import { useEffect, useMemo, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { MapboxOverlay } from '@deck.gl/mapbox'
import { type Map as MapLibreMap, LngLatBounds} from 'maplibre-gl'
import NodePopup from '../ui/NodePopup'
import SelectionBar from '../ui/SelectionBar'

import { selectNodes, selectNodeLegendFilters } from '../nodes/nodeSlice'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { setSelectedNode, selectSelectedNode, clearSelectedNode} from '../ui/uiSlice'
import { createNodeLayer, isNodeVisible } from '../nodes/NodeLayer'
import { selectLinks, selectFilters as selectLinkFilters } from '../links/linkSlice'
import { selectDevices } from '../devices/deviceSlice'
import { createLinkLayer } from '../links/LinkLayer'
import type { Node } from '../../types/models'
import { flyTo, selectMap } from './mapSlice'
import { selectSectors, selectSectorFilters} from '../sectors/sectorSlice'
import { createSectorLayer } from '../sectors/SectorLayer'

type MapAreaProps = {
    map: MapLibreMap
}

const MapArea = ({ map }: MapAreaProps) => {
    const dispatch = useAppDispatch()
    const location = useLocation()
    const navigate = useNavigate()

    const nodes = useAppSelector(selectNodes)
    const nodeFilters = useAppSelector(selectNodeLegendFilters)
    const links = useAppSelector(selectLinks)
    const linkFilters = useAppSelector(selectLinkFilters)
    const devices = useAppSelector(selectDevices)
    const sectors = useAppSelector(selectSectors)
    const sectorFilters = useAppSelector(selectSectorFilters)
    const mapState = useAppSelector(selectMap)

    const selectedNode = useAppSelector(selectSelectedNode)
    const selectedNodeId = selectedNode?.id ?? null

    const urlNodes = useMemo(() => {
        if (!location.pathname.startsWith('/nodes/')) {
            return []
        }

        const numbers = location.pathname.split('/')[2].split('-').map(Number)

        return nodes.filter((n) => n.network_number !== null && numbers.includes(n.network_number))
    }, [location.pathname, nodes]);
    // console.log('selectedNodeId:', selectedNodeId)

    const overlayRef = useRef<MapboxOverlay | null>(null)

    useEffect(() => {
        const overlay = new MapboxOverlay({ layers: [] })

        overlayRef.current = overlay
        map.addControl(overlay)

        return () => {
            map.removeControl(overlay)
            overlayRef.current = null
        }
    }, [map])

    useEffect(() => {
        map.flyTo({
            center: mapState.center,
            zoom: mapState.zoom,
            duration: 900,
            essential: true,
        })
    }, [map, mapState.center, mapState.zoom])

    useEffect(() => {
        if (urlNodes.length === 0) {
            return;
        }

        if (urlNodes.length === 1) {
            dispatch(setSelectedNode(urlNodes[0]))
            dispatch(flyTo({
                center: [urlNodes[0].longitude, urlNodes[0].latitude],
                zoom: 15,
            }))
            return;
        }
        dispatch(clearSelectedNode()) //for several nodes

        const bounds = new LngLatBounds();

        urlNodes.forEach((node) => {
            bounds.extend([node.longitude, node.latitude])
        })

        map.fitBounds(bounds, {padding:80, maxZoom:16, duration: 900})
        
    }, [urlNodes, map, dispatch])
    
    useEffect(() => {
        map.boxZoom.disable()
    }, [map])

    useEffect(() => {
        const overlay = overlayRef.current

        if (overlay === null) {
            return
        }

       
    
    
    const visibleNodes = nodes.filter((node) => isNodeVisible(node, nodeFilters))

        function onNodeClick(node: Node, addToSelection: boolean) {
            if (addToSelection && node.network_number !== null) {
                const numbers: number[] = []
                
                urlNodes.forEach((node) => {
                    if (node.network_number != null) {
                        numbers.push(node.network_number)
                    }
                })
                
                const position = numbers.indexOf(node.network_number)

                if (position === -1) {
                    numbers.push(node.network_number) 
                } else {
                    numbers.splice(position, 1)
                }

                if (numbers.length === 0) {
                    navigate('/')
                } else {
                    navigate('/nodes/' + numbers.join('-'))
                }
                return
            }



            dispatch(setSelectedNode(node))

            dispatch(flyTo({
                center: [
                    node.longitude,
                    node.latitude
                ],
                zoom: 15
            }))

            if (node.network_number !== null) {
                navigate('/nodes/' + node.network_number)
            }
        }




        const selectedNodeIds = urlNodes.map((node) => node.id)

        const dimOthers = urlNodes.length >= 2

        const sectorLayer = createSectorLayer( sectors, selectedNodeId, nodes, nodeFilters, sectorFilters, links ).clone({opacity:dimOthers ? 0.1 : 1})

        const linkLayer = createLinkLayer( links, devices, nodes, nodeFilters, linkFilters).clone({opacity:dimOthers ? 0.15 : 1})

        const nodeLayer = createNodeLayer({
            nodes: visibleNodes,
            selectedNodeIds,
            onNodeClick
        })

        overlay.setProps({
            layers: [
                sectorLayer,
                linkLayer,
                nodeLayer,
            ],
        })
    }, [map, nodes, nodeFilters, links, devices, sectors, selectedNodeId, linkFilters, sectorFilters, urlNodes, navigate, dispatch])

    console.log("nn 2241", nodes.find((n) => n.network_number === 2241))

    return (
        <>
            {urlNodes.length >= 2
               ? urlNodes.map((node) => <NodePopup key={node.id} map={map} node={node} />)
               : <NodePopup map={map} node={selectedNode} />}

            <SelectionBar selectedNodes={urlNodes} />
        </>
    )
}

export default MapArea