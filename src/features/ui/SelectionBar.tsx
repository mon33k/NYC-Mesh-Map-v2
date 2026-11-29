import { useNavigate } from 'react-router-dom'
import type { Node } from '../../types/models'

type SelectionBarProps = {
    selectedNodes: Node[]
}

const SelectionBar = ({ selectedNodes }: SelectionBarProps) => {
    const navigate = useNavigate()

    if (selectedNodes.length < 2) {
        return null
    }

    const removeNode = (nodeToRemove: Node) => {
        const remainingNumbers = selectedNodes
            .filter((node) => node.id !== nodeToRemove.id)
            .map((node) => node.network_number)

        navigate('/nodes/' + remainingNumbers.join('-'))
    }

       return (
        <div className="absolute bottom-6 left-1/2 z-30 flex w-max max-w-[90%] -translate-x-1/2 flex-wrap items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-lg">
            {selectedNodes.map((node) => (
                <span key={node.id} className="flex items-center gap-1 rounded-full border border-gray-300 py-1 pl-3 pr-1 text-sm">
                    {node.name ?? node.network_number}
                    <button type="button" onClick={() => removeNode(node)} className="h-6 w-6 text-xs text-gray-500">✕</button>
                </span>
            ))}

            <button type="button" onClick={() => navigator.clipboard.writeText(window.location.href)} className="px-2 py-1 text-sm font-semibold text-blue-600">Copy link</button>

            <button type="button" onClick={() => navigate('/')} className="px-2 py-1 text-sm text-gray-500">Clear</button>
        </div>
    )
}

export default SelectionBar