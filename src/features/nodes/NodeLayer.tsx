import { ScatterplotLayer } from '@deck.gl/layers'
import type { Node, NodeLegendFilters } from '../../types/models'
import { getNodeColor, getNodeSize } from './NodeColors'

type NodeLayerProps = {
    nodes: Node[]
    selectedNodeIds: string[]
    onNodeClick: (node: Node, addToSelection: boolean) => void
}



export function matchesNodeType(node: Node, filters: NodeLegendFilters) {
    const showAllTypes = filters.types.length === 0

    if (showAllTypes) {
        return true
    }
    return filters.types.includes(node.type)
}

export function isNodeVisible(node: Node, filters: NodeLegendFilters) {
    if (!matchesNodeType(node, filters)) {
        return false
    }

    if (node.status === 'Active') {
        return filters.active
    }

    if (node.status === 'Inactive') {
        return filters.inactive
    }

    return false
}

let shiftKeyPressed = false

window.addEventListener('keydown', (e) => {
    if (e.key === 'Shift') shiftKeyPressed = true
})

window.addEventListener('keyup', (e) => {
    if (e.key === 'Shift') shiftKeyPressed = false
})

export function createNodeLayer({ nodes, onNodeClick, selectedNodeIds }: NodeLayerProps) {
    const dimOthers = selectedNodeIds.length >= 2

    return new ScatterplotLayer<Node>({
        id: 'nodes',
        data: nodes.filter(
            (node) =>
                Number.isFinite(node.longitude) &&
                Number.isFinite(node.latitude),
        ),
        pickable: true,
        getPosition: (node) => [node.longitude, node.latitude],
        getRadius: (node) => getNodeSize(node.type),
        radiusUnits: 'pixels',
        getFillColor: (node) => {
            const color = getNodeColor(node.type, node.status)

            if (dimOthers && !selectedNodeIds.includes(node.id)) {
                return [color[0], color[1], color[2], 40]
            }
            return color;
        },
        // getLineColor: [255, 255, 255, 255],
        // getLineWidth: 1,
        stroked: true,

        getLineColor:  [255, 255, 255, 255],
          

        getLineWidth: (node) => getNodeSize(node.type) * 0.4,
        lineWidthUnits: 'pixels',
        updateTriggers: {
            getFillColor: [selectedNodeIds.join(',')],
            getLineColor: [selectedNodeIds?.join(',')],
            getLineWidth: [selectedNodeIds?.join(',')],
        },
        onClick: ( info) => {
            const clickedNode = info.object
            if (!clickedNode) return

            console.log("shiftkey pressed: ", clickedNode)

            // if (clickedNode) {
            //     onNodeClick(clickedNode, (event.srcEvent as MouseEvent).shiftKey)
            // }
            onNodeClick(clickedNode, shiftKeyPressed)
        },
    })
}