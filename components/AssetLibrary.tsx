import React, { useState } from 'react';
import { useDraggable } from '@dnd-kit/core';

import { Asset, AssetType } from '../types';
import { ASSET_TYPES } from '../constants';
import { CharacterIcon, PlaceIcon, ObjectIcon, SearchIcon } from './Icons';

interface AssetCardProps {
    asset: Asset;
    onEdit: (asset: Asset) => void;
}

const AssetCard: React.FC<AssetCardProps> = ({ asset, onEdit }) => {
    const { attributes, listeners, setNodeRef, transform } = useDraggable({
        id: asset.id,
    });
    
    const style = transform ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        zIndex: 1000,
    } : undefined;

    return (
        <div 
            ref={setNodeRef} 
            style={style}
            {...listeners}
            {...attributes}
            className="bg-gray-700 p-3 rounded-lg mb-2 cursor-grab active:cursor-grabbing shadow-md hover:bg-gray-600 transition-colors"
        >
            <div className="flex justify-between items-start">
                <div className="flex-1">
                    <h4 className="font-bold text-white">{asset.name}</h4>
                    <p className="text-sm text-gray-400 mt-1 line-clamp-2">{asset.description}</p>
                </div>
                <button onClick={() => onEdit(asset)} className="ml-2 p-1 rounded hover:bg-gray-500 text-gray-400 hover:text-white">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L14.732 3.732z" /></svg>
                </button>
            </div>
            {asset.image && <img src={asset.image} alt={asset.name} className="mt-2 rounded-md max-h-24 w-full object-cover"/>}
            <div className="flex flex-wrap gap-1 mt-2">
                {asset.tags.map(tag => (
                    <span key={tag} className="text-xs bg-gray-600 text-cyan-400 px-2 py-0.5 rounded-full">{tag}</span>
                ))}
            </div>
        </div>
    );
};


interface AssetLibraryProps {
    assets: Asset[];
    onEditAsset: (asset: Asset) => void;
    visible: boolean;
}

const AssetLibrary: React.FC<AssetLibraryProps> = ({ assets, onEditAsset, visible }) => {
    const [activeTab, setActiveTab] = useState<AssetType>(AssetType.Character);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredAssets = assets
        .filter(asset => asset.type === activeTab)
        .filter(asset => 
            asset.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
            asset.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            asset.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
        );
    
    const ICONS: Record<string, React.ReactNode> = {
        [AssetType.Character]: <CharacterIcon />,
        [AssetType.Place]: <PlaceIcon />,
        [AssetType.Object]: <ObjectIcon />,
    };

    if (!visible) return null;

    return (
        <aside className="w-1/3 max-w-sm flex flex-col bg-gray-800 p-4 border-r border-gray-700 h-full overflow-y-auto">
            <h2 className="text-xl font-semibold mb-4 text-white">Asset Library</h2>

            <div className="relative mb-4">
                <input
                    type="text"
                    placeholder="Search assets..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <SearchIcon />
                </div>
            </div>

            <div className="flex border-b border-gray-600 mb-4">
                {ASSET_TYPES.map(({ key, label }) => (
                    <button
                        key={key}
                        onClick={() => setActiveTab(key)}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium transition-colors ${
                            activeTab === key
                                ? 'border-b-2 border-cyan-400 text-cyan-400'
                                : 'text-gray-400 hover:text-white'
                        }`}
                    >
                        {ICONS[key]}
                        {label}
                    </button>
                ))}
            </div>

            <div className="flex-1 overflow-y-auto pr-2 -mr-2">
                {filteredAssets.length > 0 ? (
                    filteredAssets.map(asset => (
                        <AssetCard key={asset.id} asset={asset} onEdit={onEditAsset} />
                    ))
                ) : (
                    <p className="text-gray-400 text-center mt-8">No assets found for this category.</p>
                )}
            </div>
        </aside>
    );
};

export default AssetLibrary;
