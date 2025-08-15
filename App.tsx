import React, { useState, useEffect, useCallback } from 'react';
import { DndContext, closestCenter, DragEndEvent } from '@dnd-kit/core';

import { Asset, AssetType, Prompt, AppData, PlaceAsset } from './types';
import { useIndexedDB } from './hooks/useIndexedDB';
import AssetLibrary from './components/AssetLibrary';
import PromptComposer from './components/PromptComposer';
import BottomBar from './components/BottomBar';
import { PlusIcon } from './components/Icons';
import AssetModal from './components/AssetModal';

const App: React.FC = () => {
  const { db, dbInitialized } = useIndexedDB();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [activePrompt, setActivePrompt] = useState<Prompt | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [basePrompt, setBasePrompt] = useState('');

  const buildBasePrompt = useCallback((prompt: Prompt | null, allAssets: Asset[]): string => {
    if (!prompt) return '';

    let narrative = prompt.content;
    
    // Check if content is already JSON, if so, don't try to replace placeholders
    try {
        JSON.parse(narrative);
    } catch(e) {
        // Replace asset name placeholders with descriptions for a more detailed context
        narrative = narrative.replace(/\{(.+?)\}/g, (match, assetName) => {
            const asset = allAssets.find(a => a.name === assetName);
            return asset ? asset.description : match;
        });
    }
    
    let context = '';
    const place = allAssets.find(a => a.id === prompt.placeId) as PlaceAsset | undefined;
    if (place) {
        context += `Scene takes place at ${place.name} (${place.description}).\n`;
    }

    if (prompt.timeOfDay) {
        context += `Time of day: ${prompt.timeOfDay}.\n`;
    }
    
    if (prompt.cameraAngle || prompt.cameraMovement) {
        const angle = prompt.cameraAngle ? `${prompt.cameraAngle} angle` : '';
        const movement = prompt.cameraMovement ? `${prompt.cameraMovement} movement` : 'static shot';
        context += `Camera: ${angle}${angle && movement ? ', ' : ''}${movement}.\n`;
    }
    
    return `${context}\n${narrative}`.trim();
  }, []);

  const loadData = useCallback(async () => {
    if (!db) return;
    const allAssets: Asset[] = [];
    // Ensure AssetType enum doesn't contain 'styles'
    const assetTypes = Object.values(AssetType).filter(t => typeof t === 'string');
    for (const type of assetTypes) {
      const assetsFromStore = await db.getAll(type);
      allAssets.push(...assetsFromStore);
    }
    setAssets(allAssets);

    const allPrompts = await db.getAll('prompts');
    setPrompts(allPrompts);
    if (allPrompts.length > 0) {
      setActivePrompt(allPrompts[0]);
    } else {
      handleNewPrompt();
    }
  }, [db]);

  useEffect(() => {
    if (dbInitialized) {
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dbInitialized]);
  
  useEffect(() => {
      setBasePrompt(buildBasePrompt(activePrompt, assets));
  }, [activePrompt, assets, buildBasePrompt]);

  const handleNewPrompt = () => {
    const newPrompt: Prompt = {
      id: `prompt_${Date.now()}`,
      title: 'Untitled Scene',
      content: '',
      linkedAssetIds: [],
    };
    setActivePrompt(newPrompt);
    setPrompts(prev => [...prev, newPrompt]);
  };

  const handleSavePrompt = async () => {
    if (!db || !activePrompt) return;
    await db.put('prompts', activePrompt);
    const existingIndex = prompts.findIndex(p => p.id === activePrompt.id);
    if (existingIndex > -1) {
      const newPrompts = [...prompts];
      newPrompts[existingIndex] = activePrompt;
      setPrompts(newPrompts);
    } else {
      setPrompts([...prompts, activePrompt]);
    }
  };

  const handleSaveAsset = async (asset: Asset) => {
    if (!db) return;
    await db.put(asset.type, asset);
    const existingIndex = assets.findIndex(a => a.id === asset.id);
    if (existingIndex > -1) {
        const newAssets = [...assets];
        newAssets[existingIndex] = asset;
        setAssets(newAssets);
    } else {
        setAssets([...assets, asset]);
    }
    closeModal();
  };

  const handleDeleteAsset = async (assetId: string, type: AssetType) => {
    if (!db) return;
    await db.delete(type, assetId);
    setAssets(assets.filter(a => a.id !== assetId));
    closeModal();
  };

  const openModalForNew = () => {
    setEditingAsset(null);
    setIsModalOpen(true);
  };

  const openModalForEdit = (asset: Asset) => {
    setEditingAsset(asset);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingAsset(null);
  };
  
  const handleDragEnd = (event: DragEndEvent) => {
    if (event.over && event.over.id === 'prompt-composer-drop-area' && activePrompt) {
      const assetId = event.active.id as string;
      const asset = assets.find(a => a.id === assetId);
      if (asset) {
        const textToInsert = `{${asset.name}}`;
        
        setActivePrompt({
          ...activePrompt,
          content: activePrompt.content ? `${activePrompt.content} ${textToInsert}` : textToInsert,
          linkedAssetIds: [...new Set([...activePrompt.linkedAssetIds, asset.id])]
        });
      }
    }
  };

  const handleExport = () => {
    const data: AppData = { assets, prompts };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'promptstyler_backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const text = e.target?.result as string;
          const data: AppData = JSON.parse(text);
          if (data.assets && data.prompts && db) {
            await db.clear('prompts');
            const assetTypes = Object.values(AssetType).filter(t => typeof t === 'string');
            for (const type of assetTypes) {
                await db.clear(type);
            }
            for (const asset of data.assets) {
                if(Object.values(AssetType).includes(asset.type)){
                    await db.put(asset.type, asset);
                }
            }
            for (const prompt of data.prompts) {
                await db.put('prompts', prompt);
            }
            loadData();
          }
        } catch (error) {
          console.error("Failed to import data:", error);
          alert("Error importing file. Please make sure it's a valid PromptStyler JSON backup.");
        }
      };
      reader.readAsText(file);
    }
  };
  
  const handleGeneratedPrompt = (newContent: string) => {
      if (activePrompt) {
          setActivePrompt({...activePrompt, content: newContent});
      }
  }

  if (!dbInitialized) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-cyan-400 text-xl">Initializing Database...</div>
      </div>
    );
  }

  return (
    <DndContext onDragEnd={handleDragEnd} collisionDetection={closestCenter}>
      <div className="h-screen w-screen flex flex-col bg-gray-900 font-sans">
        <header className="flex items-center justify-between p-4 bg-gray-800 border-b border-gray-700">
            <div className="flex items-center">
                 <button onClick={() => setSidebarVisible(!sidebarVisible)} className="mr-4 p-2 rounded hover:bg-gray-700">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
                </button>
                <h1 className="text-2xl font-bold text-cyan-400">PromptStyler</h1>
            </div>
            <button onClick={openModalForNew} className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                <PlusIcon /> New Asset
            </button>
        </header>
        <main className="flex flex-1 overflow-hidden">
          <AssetLibrary 
            assets={assets} 
            onEditAsset={openModalForEdit} 
            visible={sidebarVisible} 
          />
          <PromptComposer
            activePrompt={activePrompt}
            setActivePrompt={setActivePrompt}
            prompts={prompts}
            onSelectPrompt={setActivePrompt}
            onNewPrompt={handleNewPrompt}
            assets={assets}
          />
        </main>
        <BottomBar
            onSave={handleSavePrompt}
            onExport={handleExport}
            onImport={handleImport}
            basePromptForGenerator={basePrompt}
            promptForVideo={activePrompt?.content || ''}
            onGeneratedPrompt={handleGeneratedPrompt}
        />
        <AssetModal
            isOpen={isModalOpen}
            onClose={closeModal}
            onSave={handleSaveAsset}
            onDelete={handleDeleteAsset}
            asset={editingAsset}
        />
      </div>
    </DndContext>
  );
};

export default App;
