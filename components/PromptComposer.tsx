import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { Prompt, Asset, AssetType, PlaceAsset, TimeOfDayOptions, CameraAngleOptions, CameraMovementOptions, TimeOfDay, CameraAngle, CameraMovement } from '../types';
import { PlusIcon } from './Icons';

interface PromptComposerProps {
    activePrompt: Prompt | null;
    setActivePrompt: (prompt: Prompt) => void;
    prompts: Prompt[];
    onSelectPrompt: (prompt: Prompt) => void;
    onNewPrompt: () => void;
    assets: Asset[];
}

const PromptComposer: React.FC<PromptComposerProps> = ({ activePrompt, setActivePrompt, prompts, onSelectPrompt, onNewPrompt, assets }) => {
    const { isOver, setNodeRef } = useDroppable({
        id: 'prompt-composer-drop-area',
    });
    
    const places = assets.filter(a => a.type === AssetType.Place) as PlaceAsset[];

    const handleFieldChange = (field: keyof Prompt, value: any) => {
        if(activePrompt) {
            setActivePrompt({ ...activePrompt, [field]: value });
        }
    };

    return (
        <div className="flex-1 flex h-full">
            <div className="w-56 bg-gray-800 border-r border-gray-700 flex flex-col">
                <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                    <h3 className="font-semibold">Scenes</h3>
                    <button onClick={onNewPrompt} className="p-1 rounded hover:bg-gray-700 text-cyan-400">
                        <PlusIcon />
                    </button>
                </div>
                <ul className="flex-1 overflow-y-auto">
                    {prompts.map(prompt => (
                        <li key={prompt.id}>
                            <button
                                onClick={() => onSelectPrompt(prompt)}
                                className={`w-full text-left px-4 py-2 text-sm ${
                                    activePrompt?.id === prompt.id ? 'bg-cyan-500 text-white' : 'hover:bg-gray-700'
                                }`}
                            >
                                {prompt.title}
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
            <div className="flex-1 flex flex-col p-6 bg-gray-900 overflow-y-auto">
                {activePrompt ? (
                    <>
                        <input
                            type="text"
                            value={activePrompt.title}
                            onChange={e => handleFieldChange('title', e.target.value)}
                            className="text-2xl font-bold bg-transparent border-b-2 border-gray-700 focus:border-cyan-400 focus:outline-none pb-2 mb-4"
                            placeholder="Scene Name"
                        />

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                            <div className="flex flex-col">
                                <label className="text-sm text-gray-400 mb-1">Place</label>
                                <select value={activePrompt.placeId || ''} onChange={e => handleFieldChange('placeId', e.target.value)} className="bg-gray-700 border border-gray-600 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-cyan-500">
                                    <option value="">-- Select Place --</option>
                                    {places.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                            </div>
                             <div className="flex flex-col">
                                <label className="text-sm text-gray-400 mb-1">Time of Day</label>
                                <select value={activePrompt.timeOfDay || ''} onChange={e => handleFieldChange('timeOfDay', e.target.value as TimeOfDay)} className="bg-gray-700 border border-gray-600 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-cyan-500">
                                    <option value="">-- Select Time --</option>
                                    {TimeOfDayOptions.map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                            </div>
                             <div className="flex flex-col">
                                <label className="text-sm text-gray-400 mb-1">Camera Angle</label>
                                <select value={activePrompt.cameraAngle || ''} onChange={e => handleFieldChange('cameraAngle', e.target.value as CameraAngle)} className="bg-gray-700 border border-gray-600 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-cyan-500">
                                    <option value="">-- Select Angle --</option>
                                    {CameraAngleOptions.map(a => <option key={a} value={a}>{a}</option>)}
                                </select>
                            </div>
                             <div className="flex flex-col">
                                <label className="text-sm text-gray-400 mb-1">Camera Movement</label>
                                <select value={activePrompt.cameraMovement || ''} onChange={e => handleFieldChange('cameraMovement', e.target.value as CameraMovement)} className="bg-gray-700 border border-gray-600 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-cyan-500">
                                    <option value="">-- Select Movement --</option>
                                    {CameraMovementOptions.map(m => <option key={m} value={m}>{m}</option>)}
                                </select>
                            </div>
                        </div>

                        <textarea
                            ref={setNodeRef}
                            value={activePrompt.content}
                            onChange={e => handleFieldChange('content', e.target.value)}
                            placeholder="Compose your scene narrative here... Drag character or object assets to reference them. Or, click 'Generate Prompt' to create a detailed JSON prompt."
                            className={`flex-1 w-full bg-gray-800 rounded-lg p-4 focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-none text-base leading-relaxed transition-colors min-h-[300px] font-mono ${
                                isOver ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-gray-900' : ''
                            }`}
                        />
                    </>
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">
                        <p>Select a scene or create a new one to start.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PromptComposer;
