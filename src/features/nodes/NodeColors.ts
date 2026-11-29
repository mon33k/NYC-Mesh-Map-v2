type NodeColor = [number, number, number, number]

const colorsByKey: Record<string, NodeColor> = {
    default: [170, 170, 170, 255], //Gray
    standard: [255, 45, 85, 255], //Red 
    active: [255, 45, 85, 255], //pink red
    remote: [255, 45, 85, 255], //orange
    kiosk: [255, 45, 85, 255], //pink red
    'nn-assigned': [255, 166, 201, 255], //light pink
    dead: [170, 170, 170, 255], //gray
    hub: [90, 200, 250, 255], // 
    omni: [90, 200, 250, 255], //light blue
    supernode: [0, 122, 255, 255], //purple
    sector: [0, 122, 255, 255], //blue
    backbone: [0, 122, 255, 255], //blue
    linknyc: [1, 162, 235, 255], //cyan blue
    pop: [246, 190, 0, 255], //yellow
    ap: [0, 255, 0, 255], //dark blue
    sn: [0, 0, 0, 255], //black
    'non-hub': [255, 45, 85, 255], //pink red
    potential: [119, 119, 119, 255], //dark gray
    'potential-hub': [119, 119, 119, 255], //dark gray
    'potential-supernode': [119, 119, 119, 255], //dark gray
    vpn: [204, 153, 255, 255], // purple
    fiber: [246, 190, 0, 255], // darker yellow
}

export function getNodeIconKey(type = '', status = ''): string {
    const normalizedType = type.toLowerCase().replace(/\s+/g, '-')
    const normalizedStatus = status.toLowerCase().replace(/\s+/g, '-')

    if (normalizedStatus === 'inactive') return 'dead'
    if (normalizedStatus === 'planned') return 'potential'

    if (
        [
            'ap',
            'hub',
            'pop',
            'remote',
            'standard',
            'supernode',
            'vpn',
            'linknyc',
            'fiber',
            'sector',
            'backbone',
            'sn',
            'omni',
        ].includes(normalizedType)
    ) {
        return normalizedType
    }

    if (normalizedStatus === 'active') return 'active'
    if (normalizedStatus === 'nn-assigned') return 'nn-assigned'

    return 'default'
}

export function getNodeColor(type = '', status = ''): NodeColor {
    const key = getNodeIconKey(type, status)

    return colorsByKey[key] ?? colorsByKey.default
}

export function getNodeSize(type = '') {
    const normalizedType = type.toLowerCase().replace(/\s+/g, '-')

    if (normalizedType === 'supernode') {
        return 10
    }

    if (normalizedType === 'hub') {
        return 7
    }

    if (normalizedType === 'pop') {
        return 10
    }

    return 5
}