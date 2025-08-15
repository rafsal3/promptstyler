import React, { useState } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import { MagicIcon } from './Icons';

interface PromptGeneratorProps {
    basePrompt: string;
    onPromptGenerated: (newPrompt: string) => void;
}

const isApiKeySet = !!process.env.API_KEY;

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        shot: {
            type: Type.OBJECT,
            properties: {
                composition: { type: Type.STRING, description: 'Detailed description of the shot composition (e.g., low-angle, close-up, wide shot).' },
                camera_motion: { type: Type.STRING, description: 'Description of camera movement (e.g., slow dolly, tracking shot, static).' },
                frame_rate: { type: Type.STRING, description: 'Frame rate for the shot (e.g., 24fps, 120fps for slow motion).' },
                film_grain: { type: Type.STRING, description: 'Type of film grain, if any (e.g., fine cinematic grain, none).' },
            },
        },
        subject: {
            type: Type.OBJECT,
            properties: {
                description: { type: Type.STRING, description: 'Detailed description of the main subject.' },
                wardrobe: { type: Type.STRING, description: 'Description of the subject\'s clothing and accessories.' },
            },
        },
        scene: {
            type: Type.OBJECT,
            properties: {
                location: { type: Type.STRING, description: 'The primary location of the scene.' },
                time_of_day: { type: Type.STRING, description: 'The time of day (e.g., golden hour, midnight, noon).' },
                environment: { type: Type.STRING, description: 'Details about the surrounding environment and atmosphere.' },
            },
        },
        visual_details: {
            type: Type.OBJECT,
            properties: {
                action: { type: Type.STRING, description: 'Specific actions happening in the scene.' },
                props: { type: Type.STRING, description: 'Key props and objects visible in the scene.' },
            },
        },
        cinematography: {
            type: Type.OBJECT,
            properties: {
                lighting: { type: Type.STRING, description: 'Description of the lighting style (e.g., diffused sunlight, dramatic key light).' },
                tone: { type: Type.STRING, description: 'The overall mood and tone of the scene (e.g., modern, aspirational, gritty).' },
            },
        },
        audio: {
            type: Type.OBJECT,
            properties: {
                ambient: { type: Type.STRING, description: 'Description of the ambient sounds.' },
                soundtrack: { type: Type.STRING, description: 'Suggestion for the type of music or score.' },
            },
        },
        color_palette: { type: Type.STRING, description: 'A description of the color palette (e.g., warm golds, soft browns, monochromatic).' },
    },
};

const PromptGenerator: React.FC<PromptGeneratorProps> = ({ basePrompt, onPromptGenerated }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const generatePrompt = async () => {
        if (!basePrompt) {
            setError("Cannot generate a prompt from an empty scene.");
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const fullRequest = `Based on the following information, generate a detailed cinematic prompt in JSON format. The JSON object should conform to the provided schema. Expand on the ideas, describe the atmosphere, and create a compelling visual narrative, but stay true to the core elements provided.\n\n---\n\n${basePrompt}`;
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: fullRequest,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: responseSchema,
                }
            });
            
            // Parse and re-stringify with indentation for readability
            const formattedJson = JSON.stringify(JSON.parse(response.text), null, 2);
            onPromptGenerated(formattedJson);

        } catch (err: any) {
            console.error(err);
            setError(`An error occurred: ${err.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
            <button
                onClick={generatePrompt}
                disabled={!isApiKeySet || isLoading}
                title={!isApiKeySet ? "API key not configured" : "Use AI to write a detailed prompt"}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
            >
                {isLoading ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                ) : (
                    <MagicIcon />
                )}
                Generate Prompt
            </button>
            {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
        </div>
    );
};

export default PromptGenerator;
