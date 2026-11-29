type NodeColor = [number, number, number, number]

const colorsByKey: Record<string, NodeColor> = {
    default: [170, 170, 170, 255], //#aaaaaa
    standard: [255, 45, 85, 255], //#ff2d55
    active: [255, 45, 85, 255], //#ff2d55
    remote: [255, 45, 85, 255], //#ff2d55
    kiosk: [255, 45, 85, 255], //#ff2d55
    'nn-assigned': [255, 166, 201, 255], //#ffa6c9
    dead: [170, 170, 170, 255], //#aaaaaa
    hub: [90, 200, 250, 255], //#5ac8fa
    omni: [90, 200, 250, 255], //#5ac8fa
    supernode: [0, 122, 255, 255], //#007aff
    sector: [0, 122, 255, 255], //#007aff
    backbone: [0, 122, 255, 255], //#007aff
    linknyc: [1, 162, 235, 255], //#01a2eb
    pop: [246, 190, 0, 255], //#f6be00
    ap: [0, 255, 0, 255], //#00ff00
    sn: [0, 0, 0, 255], //#000000
    'non-hub': [255, 45, 85, 255], //#ff2d55
    potential: [119, 119, 119, 255], //#777777
    'potential-hub': [119, 119, 119, 255], //#777777
    'potential-supernode': [119, 119, 119, 255], //#777777
    vpn: [204, 153, 255, 255], //#cc99ff
    fiber: [246, 190, 0, 255], //#f6be00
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