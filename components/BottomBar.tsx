import React, { useRef } from 'react';
import { SaveIcon, ExportIcon, ImportIcon } from './Icons';
import VideoGenerator from './VideoGenerator';
import PromptGenerator from './PromptGenerator';

interface BottomBarProps {
    onSave: () => void;
    onExport: () => void;
    onImport: (event: React.ChangeEvent<HTMLInputElement>) => void;
    basePromptForGenerator: string;
    promptForVideo: string;
    onGeneratedPrompt: (newPrompt: string) => void;
}

const BottomBar: React.FC<BottomBarProps> = ({ onSave, onExport, onImport, basePromptForGenerator, promptForVideo, onGeneratedPrompt }) => {
    const importInputRef = useRef<HTMLInputElement>(null);

    return (
        <footer className="bg-gray-800 border-t border-gray-700 p-3 flex justify-between items-center">
            <div className="flex items-center gap-4">
                <button onClick={() => importInputRef.current?.click()} className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                    <ImportIcon /> Import
                </button>
                <input type="file" ref={importInputRef} onChange={onImport} accept=".json" className="hidden" />
                <button onClick={onExport} className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                    <ExportIcon /> Export
                </button>
                 <button onClick={onSave} className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                    <SaveIcon /> Save Scene
                </button>
            </div>
            <div className="flex items-center gap-4">
                <PromptGenerator basePrompt={basePromptForGenerator} onPromptGenerated={onGeneratedPrompt} />
                <VideoGenerator prompt={promptForVideo} />
            </div>
        </footer>
    );
};

export default BottomBar;
