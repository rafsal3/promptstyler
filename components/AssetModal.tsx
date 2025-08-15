import React, { useState, useEffect } from 'react';
import { Asset, AssetType, TimeOfDayOptions } from '../types';
import { ASSET_TYPES } from '../constants';
import { TrashIcon } from './Icons';

interface AssetModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (asset: Asset) => void;
    onDelete: (assetId: string, type: AssetType) => void;
    asset: Asset | null;
}

const AssetModal: React.FC<AssetModalProps> = ({ isOpen, onClose, onSave, onDelete, asset }) => {
    const [currentAsset, setCurrentAsset] = useState<Partial<Asset>>({
        type: AssetType.Character,
        tags: []
    });
    const [tagInput, setTagInput] = useState('');

    useEffect(() => {
        if (asset) {
            setCurrentAsset(asset);
        } else {
            setCurrentAsset({
                id: `asset_${Date.now()}`,
                type: AssetType.Character,
                name: '',
                description: '',
                tags: [],
                image: undefined,
            });
        }
    }, [asset, isOpen]);

    if (!isOpen) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setCurrentAsset({ ...currentAsset, [e.target.name]: e.target.value });
    };

    const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            const newTag = tagInput.trim();
            if (newTag && !currentAsset.tags?.includes(newTag)) {
                setCurrentAsset({ ...currentAsset, tags: [...(currentAsset.tags || []), newTag] });
            }
            setTagInput('');
        }
    };
    
    const removeTag = (tagToRemove: string) => {
        setCurrentAsset({ ...currentAsset, tags: currentAsset.tags?.filter(tag => tag !== tagToRemove) });
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setCurrentAsset({ ...currentAsset, image: reader.result as string });
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleSave = () => {
        if (currentAsset.name && currentAsset.description && currentAsset.type && currentAsset.id) {
            onSave(currentAsset as Asset);
        } else {
            alert("Please fill in all required fields.");
        }
    };

    const handleDelete = () => {
        if (asset && window.confirm(`Are you sure you want to delete "${asset.name}"?`)) {
            onDelete(asset.id, asset.type);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-lg shadow-xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <h2 className="text-2xl font-bold mb-6 text-white">{asset ? 'Edit Asset' : 'Create New Asset'}</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Asset Type</label>
                        <select name="type" value={currentAsset.type} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-cyan-500">
                            {ASSET_TYPES.map(({ key, label }) => (
                                <option key={key} value={key}>{label}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Name</label>
                        <input type="text" name="name" value={currentAsset.name || ''} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
                    </div>
                </div>

                {currentAsset.type === AssetType.Place && (
                    <div className="mt-6">
                        <label className="block text-sm font-medium text-gray-400 mb-1">Time of Day</label>
                        <select name="timeOfDay" value={(currentAsset as any).timeOfDay || ''} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-cyan-500">
                            <option value="">-- Optional --</option>
                            {TimeOfDayOptions.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                )}

                <div className="mt-6">
                    <label className="block text-sm font-medium text-gray-400 mb-1">Description</label>
                    <textarea name="description" value={currentAsset.description || ''} onChange={handleChange} rows={4} className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
                </div>

                <div className="mt-6">
                    <label className="block text-sm font-medium text-gray-400 mb-1">Tags (press Enter to add)</label>
                    <div className="flex flex-wrap items-center gap-2 bg-gray-700 border border-gray-600 rounded-lg p-2">
                        {currentAsset.tags?.map(tag => (
                            <span key={tag} className="flex items-center gap-1 bg-gray-600 text-cyan-400 px-2 py-1 rounded-full text-sm">
                                {tag}
                                <button onClick={() => removeTag(tag)} className="text-white hover:text-red-400">×</button>
                            </span>
                        ))}
                        <input
                            type="text"
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            onKeyDown={handleTagKeyDown}
                            className="bg-transparent focus:outline-none flex-1 min-w-[100px]"
                            placeholder="Add a tag..."
                        />
                    </div>
                </div>

                 <div className="mt-6">
                    <label className="block text-sm font-medium text-gray-400 mb-1">Reference Image (for preview only)</label>
                    <input type="file" onChange={handleImageUpload} accept="image/*" className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-cyan-500 file:text-white hover:file:bg-cyan-400" />
                    {currentAsset.image && <img src={currentAsset.image} alt="Preview" className="mt-4 rounded-lg max-h-40" />}
                </div>

                <div className="mt-8 flex justify-between items-center">
                    <div>
                        {asset && (
                             <button onClick={handleDelete} className="flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                                <TrashIcon /> Delete
                            </button>
                        )}
                    </div>
                    <div className="flex gap-4">
                        <button onClick={onClose} className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-lg transition-colors">Cancel</button>
                        <button onClick={handleSave} className="bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-2 px-4 rounded-lg transition-colors">Save Asset</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AssetModal;
