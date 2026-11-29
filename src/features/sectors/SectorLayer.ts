import { PolygonLayer } from '@deck.gl/layers'
import type { Link, Node, NodeLegendFilters, Sector } from '../../types/models'
import { isNodeVisible } from '../nodes/NodeLayer'
import type { SectorFilters } from './sectorSlice'
import { shouldShowSector } from './SectorStyles'

type Position = [number, number] // [long, lat] bc deckgl

// deg to radian bc js trig uses radians
function degreesToRadians(degrees: number) {
    return (degrees * Math.PI) / 180
}

function radiansToDegrees(radians: number) {
    return (radians * 180) / Math.PI
}

// Using distance point formula to find one point from a starting location, direction, and distance
// Under "Destination point given ditance" section here https://www.movable-type.co.uk/scripts/latlong.html
function movePoint(
    startLongitude: number,
    startLatitude: number,
    direction: number, 
    distanceInMeters: number, 
): Position {
    const earthRadius = 6371000 // earth radius in meters
    const distance = distanceInMeters / earthRadius // convert meter distance 
    const directionInRadians = degreesToRadians(direction) // compass dir to radians
    const startLat = degreesToRadians(startLatitude)
    const startLng = degreesToRadians(startLongitude)
    // find new lat of new point
    // use start lat, distance and direction to find new lat
    const endLat = Math.asin(
        Math.sin(startLat) * Math.cos(distance) +
        // secondpart of destination point formula 
        Math.cos(startLat) *
            Math.sin(distance) *
            Math.cos(directionInRadians),
    )

    const endLng = startLng + Math.atan2(
        Math.sin(directionInRadians) *
            Math.sin(distance) *
            Math.cos(startLat),
        Math.cos(distance) -
            Math.sin(startLat) * Math.sin(endLat),
    )

    return [
        radiansToDegrees(endLng),
        radiansToDegrees(endLat),
    ]
}

// similar to the old Google Maps getPath function of center to points around the outside to center
function getSectorPolygon(sector: Sector, inner: number = 0, outer: number = 1) {
    const points: Position[] = []
    // const center: Position = [
    //     sector.longitude,
    //     sector.latitude,
    // ]

    // const points: Position[] = [center]

    const startAngle = sector.azimuth - sector.width / 2 // find angle at left edge sector
    const endAngle = sector.azimuth + sector.width / 2 // find angle at right edge sector
    const radiusInMeters = sector.radius * 1000 * outer // radius converted from km to m

    for (
        let angle = startAngle;
        angle <= endAngle; // keep adding pts until sector right edge
        angle += 3 // moving along sector wedge 3 deg at a time
    ) {
        const point = movePoint(
            sector.longitude,
            sector.latitude,
            angle,
            radiusInMeters,
        )
        points.push(point)
    }
    // points.push(center)
    for (let angle = endAngle; angle >= startAngle; angle -= 3) {
        points.push(movePoint(sector.longitude, sector.latitude, angle, sector.radius * 1000 * inner))
    }

    return points
}


function passesBandFilter(sector: Sector, linkById: Map<string, Link>, sectorFilters: SectorFilters) {
    if (sector.width >= 360) {
        return sectorFilters.omni
    }

    let is5Ghz = false
    let is60Ghz = false

    const sectorLinks = [...(sector.links_from ?? []), ...(sector.links_to ?? [])]

    for (const sectorLink of sectorLinks) {
        const link = linkById.get(sectorLink.id)

        if (link === undefined) {
            continue
        }
        if (link.type === '60 GHz') {
            is60Ghz = true
        }
        if (link.type?.startsWith('5 GHz')) {
            is5Ghz = true
        }
    }

    if (!is5Ghz && !is60Ghz && sector.width > 90) {
        is5Ghz = true
    }
    if (!is5Ghz && !is60Ghz) {
        return sectorFilters.narrow || sectorFilters.wide
    }

    return (is5Ghz && sectorFilters.narrow) || (is60Ghz && sectorFilters.wide)
}

// creates deckgl layer to draw all visible sectors either all or one by selectedNodeId
export function createSectorLayer(sectors: Sector[], selectedNodeId: string | null, nodes: Node[], nodeFilters: NodeLegendFilters, sectorFilters: SectorFilters, links: Link[]) {
    const nodeByID = new Map(nodes.map((node) => [node.id, node]))
    const linkById = new Map(links.map((link) => [link.id, link]))
    
    const visibleSectors = sectors.filter((sector) => {
        if (!shouldShowSector(sector, selectedNodeId)) return false
        
        const node = nodeByID.get(sector.node.id)

        if (!node) {
            console.log('no node for sector: ', sector.node.id)
            return false
        }
        if (!isNodeVisible(node, nodeFilters)) return false
        
        if(!passesBandFilter(sector, linkById, sectorFilters)) return false
        
        return true
    })
    

    // return new PolygonLayer<Sector>({
    //     id: 'sectors',
    //     data: visibleSectors,

    //     getPolygon: getSectorPolygon,
    //     getFillColor: getSectorColor,

    //     getLineColor: [37, 99, 235, 120],
    //     getLineWidth: 1,
    //     lineWidthUnits: 'pixels',

    //     filled: true,
    //     stroked: true,
    //     pickable: false,
    // })
    const alphas = [65, 62, 59, 56, 53, 50, 47, 44, 41, 38, 35, 32, 29, 26, 23, 20, 17, 14, 11, 8]
    const bands = visibleSectors.flatMap((sector) => alphas.map((alpha, i) => ({ sector, i, alpha })))

    return new PolygonLayer({
        id: 'sectors',
        data: bands,

        getPolygon: (band) => getSectorPolygon(band.sector, band.i / alphas.length, (band.i + 1) / alphas.length),
        getFillColor: (band) => [37, 99, 235, band.alpha],

        filled: true,
        stroked: false,
        pickable: false,
    })

}