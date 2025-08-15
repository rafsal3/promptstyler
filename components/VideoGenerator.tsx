import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { VideoIcon } from './Icons';

interface VideoGeneratorProps {
    prompt: string;
}

const isApiKeySet = !!process.env.API_KEY;

const VideoGenerator: React.FC<VideoGeneratorProps> = ({ prompt }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [statusMessage, setStatusMessage] = useState('');

    const generateVideo = async () => {
        if (!prompt) {
            setError("Prompt cannot be empty.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setVideoUrl(null);
        setStatusMessage('Initializing video generation...');

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

            setStatusMessage('Sending prompt to the AI model...');
            let operation = await ai.models.generateVideos({
                model: 'veo-2.0-generate-001',
                prompt: prompt,
                config: {
                    numberOfVideos: 1
                }
            });

            setStatusMessage('AI is thinking... This can take a few minutes. Please wait.');
            while (!operation.done) {
                await new Promise(resolve => setTimeout(resolve, 10000));
                operation = await ai.operations.getVideosOperation({ operation: operation });
                 setStatusMessage(`Processing... ${operation.metadata?.progressPercentage || 0}% complete.`);
            }

            const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;

            if (downloadLink) {
                 setStatusMessage('Fetching generated video...');
                const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
                if (!response.ok) {
                    throw new Error('Failed to download the generated video.');
                }
                const videoBlob = await response.blob();
                const url = URL.createObjectURL(videoBlob);
                setVideoUrl(url);
            } else {
                throw new Error('Video generation did not return a valid link.');
            }

        } catch (err: any) {
            console.error(err);
            setError(`An error occurred: ${err.message}`);
        } finally {
            setIsLoading(false);
            setStatusMessage('');
        }
    };

    return (
        <div>
            <button
                onClick={generateVideo}
                disabled={!isApiKeySet || isLoading}
                title={!isApiKeySet ? "API key not configured" : "Generate Video"}
                className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
            >
                <VideoIcon /> Generate Video
            </button>
            
            {isLoading && (
                 <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
                    <div className="bg-gray-800 p-8 rounded-lg text-center">
                        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-cyan-400 mx-auto"></div>
                        <p className="text-xl mt-4">{statusMessage}</p>
                    </div>
                </div>
            )}

            {error && (
                 <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50" onClick={() => setError(null)}>
                    <div className="bg-red-900 p-8 rounded-lg text-center max-w-md">
                        <h3 className="text-xl font-bold mb-2">Generation Failed</h3>
                        <p className="text-red-200">{error}</p>
                         <button onClick={() => setError(null)} className="mt-4 bg-red-700 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg">Close</button>
                    </div>
                </div>
            )}
            
            {videoUrl && (
                <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50" onClick={() => setVideoUrl(null)}>
                    <div className="bg-gray-800 p-4 rounded-lg max-w-4xl w-full">
                        <video src={videoUrl} controls autoPlay className="w-full rounded-md"></video>
                         <button onClick={() => setVideoUrl(null)} className="mt-4 w-full bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-2 px-4 rounded-lg">Close</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default VideoGenerator;
