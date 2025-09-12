import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ImageUploader } from './components/ImageUploader';
import { UIRenderer } from './components/UIRenderer';
import { LoadingSpinner } from './components/LoadingSpinner';
import { ErrorDisplay } from './components/ErrorDisplay';
import { TechStackSelectors } from './components/TechStackSelectors';
import { generateInitialUi, modifyUiWithPrompt, generateLinkedPage } from './services/geminiService';
import { 
  CSS_FRAMEWORKS, 
  JS_LIBRARIES, 
  TEMPLATE_STYLES,
  TechStackOptions
} from './constants';
import { EditIcon, SparklesIcon } from './components/Icons';

interface ImageDataType {
  file: File;
  base64: string;
  mimeType: string;
}

type LoadingState = 'idle' | 'generating' | 'modifying' | 'navigating';

const App: React.FC = () => {
  const [imageData, setImageData] = useState<ImageDataType | null>(null);
  const [initialInstructions, setInitialInstructions] = useState<string>('');
  const [generatedHtml, setGeneratedHtml] = useState<string | null>(null);
  const [loadingState, setLoadingState] = useState<LoadingState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [additionalPrompt, setAdditionalPrompt] = useState<string>('');
  const [currentPath, setCurrentPath] = useState<string>('Welcome');
  const [currentGenerationParams, setCurrentGenerationParams] = useState<string>('');


  // Tech Stack State
  const [selectedCssFramework, setSelectedCssFramework] = useState<string>(CSS_FRAMEWORKS[0].value);
  const [selectedJsLibrary, setSelectedJsLibrary] = useState<string>(JS_LIBRARIES[0].value);
  const [selectedTemplateStyle, setSelectedTemplateStyle] = useState<string>(TEMPLATE_STYLES[0].value);
  const [selectedCdnLibraries, setSelectedCdnLibraries] = useState<string>('');

  const techStackOptions: TechStackOptions = {
    cssFramework: selectedCssFramework,
    jsLibrary: selectedJsLibrary,
    templateStyle: selectedTemplateStyle,
    cdnLibraries: selectedCdnLibraries,
  };

  const handleImageReady = useCallback((
    file: File | null,
    base64: string | null,
    mimeType: string | null
  ) => {
    if (file && base64 && mimeType) {
      setImageData({ file, base64, mimeType });
      setError(null);
      // Don't clear generatedHtml or prompts here, user might want to re-gen with new image but same text
    } else {
      setImageData(null);
    }
  }, []);

  const cleanHtmlResponse = (html: string): string => {
    let cleanedHtml = html.trim();
    // More robust regex to handle optional language and various code fence styles
    const fenceRegex = /^```(?:[\w-]+)?\s*\n?(.*?)\n?\s*```$/si;
    const match = cleanedHtml.match(fenceRegex);
    if (match && match[1]) {
      cleanedHtml = match[1].trim();
    }
    // Some models might still output !DOCTYPE if not specifically told.
    // This is a simple removal, might need more robust HTML parsing for complex cases.
    cleanedHtml = cleanedHtml.replace(/<!DOCTYPE html>/i, '').trim();
    cleanedHtml = cleanedHtml.replace(/<html[^>]*>/i, '').trim();
    cleanedHtml = cleanedHtml.replace(/<\/html>/i, '').trim();
    cleanedHtml = cleanedHtml.replace(/<head[^>]*>.*?<\/head>/is, '').trim();
    cleanedHtml = cleanedHtml.replace(/<body[^>]*>/i, '').trim();
    cleanedHtml = cleanedHtml.replace(/<\/body>/i, '').trim();
    
    return cleanedHtml;
  };

  const handleGenerateUi = async () => {
    if (!imageData && !initialInstructions.trim()) {
      setError("Please upload an image or provide initial instructions.");
      return;
    }

    setLoadingState('generating');
    setError(null);
    setGeneratedHtml(null);
    // setAdditionalPrompt(''); // Keep additional prompt as it might be for iterating on the new generation

    const generationSource = imageData ? `image (${imageData.file.name})` : 'text instructions';
    const instructionsSummary = initialInstructions.trim() ? ` with instructions: "${initialInstructions.substring(0,30)}..."` : '';
    const techSummary = `Stack: ${selectedCssFramework}, ${selectedJsLibrary}, ${selectedTemplateStyle}${selectedCdnLibraries ? ', CDN: ' + selectedCdnLibraries : ''}`;
    setCurrentGenerationParams(`Generated from ${generationSource}${instructionsSummary}. ${techSummary}`);


    try {
      const html = await generateInitialUi(
        imageData?.base64 || null,
        imageData?.mimeType || null,
        initialInstructions,
        techStackOptions
      );
      setGeneratedHtml(cleanHtmlResponse(html));
      setCurrentPath(imageData ? '/ (from image & text)' : '/ (from text)');
    } catch (err) {
      if (err instanceof Error) {
        setError(`Error generating UI: ${err.message}`);
      } else {
        setError("An unknown error occurred while generating UI.");
      }
      console.error(err);
    } finally {
      setLoadingState('idle');
    }
  };

  const handleModifyUi = async () => {
    if (!generatedHtml) {
      setError("Please generate an initial UI first before modifying.");
      return;
    }
    if (!additionalPrompt.trim()) {
      setError("Please enter an instruction to modify the UI.");
      return;
    }

    setLoadingState('modifying');
    setError(null);
    
    const techSummary = `Stack: ${selectedCssFramework}, ${selectedJsLibrary}, ${selectedTemplateStyle}${selectedCdnLibraries ? ', CDN: ' + selectedCdnLibraries : ''}`;
    setCurrentGenerationParams(`Modified based on prompt. ${techSummary}`);


    try {
      const modifiedHtml = await modifyUiWithPrompt(generatedHtml, additionalPrompt, techStackOptions);
      setGeneratedHtml(cleanHtmlResponse(modifiedHtml));
    } catch (err) {
      if (err instanceof Error) {
        setError(`Error modifying UI: ${err.message}`);
      } else {
        setError("An unknown error occurred while modifying UI.");
      }
      console.error(err);
    } finally {
      setLoadingState('idle');
    }
  };

  const handleInternalLinkNavigate = async (path: string) => {
    if (!generatedHtml) {
      setError("Cannot navigate: No base UI to derive style from.");
      return;
    }
    setLoadingState('navigating');
    setError(null);
    // setAdditionalPrompt(''); // Keep additional prompt as user might want to modify the new page

    const techSummary = `Stack: ${selectedCssFramework}, ${selectedJsLibrary}, ${selectedTemplateStyle}${selectedCdnLibraries ? ', CDN: ' + selectedCdnLibraries : ''}`;
    setCurrentGenerationParams(`Navigated to "${path}". ${techSummary}`);

    try {
      const newPageHtml = await generateLinkedPage(generatedHtml, path, techStackOptions);
      setGeneratedHtml(cleanHtmlResponse(newPageHtml));
      setCurrentPath(path);
    } catch (err) {
      if (err instanceof Error) {
        setError(`Error generating page for "${path}": ${err.message}`);
      } else {
        setError(`An unknown error occurred while generating page for "${path}".`);
      }
      console.error(err);
    } finally {
      setLoadingState('idle');
    }
  };

  const canGenerate = (imageData || initialInstructions.trim()) && loadingState === 'idle';
  const generateButtonText = () => {
    if (loadingState === 'generating') return "Generating...";
    if (imageData && initialInstructions.trim()) return "Generate UI from Image & Instructions";
    if (imageData) return "Generate UI from Image";
    if (initialInstructions.trim()) return "Generate UI from Instructions";
    return "Generate UI";
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col antialiased">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8 flex flex-col lg:flex-row gap-8">
        <div className="lg:w-1/3 flex flex-col gap-6 bg-gray-800 p-6 rounded-xl shadow-2xl">
          <ImageUploader onImageReady={handleImageReady} isProcessing={loadingState !== 'idle'} />

          <div className="space-y-2">
            <label htmlFor="initial-instructions" className="block text-sm font-medium text-gray-300">
              Initial Instructions (Optional if image uploaded)
            </label>
            <textarea
              id="initial-instructions"
              rows={4}
              className="w-full p-3 bg-gray-700 border border-gray-600 rounded-md text-gray-200 placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500 custom-scrollbar resize-y"
              placeholder="e.g., 'Create a dashboard with a sidebar and main content area for charts', 'Design a login form with a dark theme'"
              value={initialInstructions}
              onChange={(e) => setInitialInstructions(e.target.value)}
              disabled={loadingState !== 'idle'}
            />
          </div>

          <button
            onClick={handleGenerateUi}
            disabled={!canGenerate}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-500 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-150 ease-in-out flex items-center justify-center shadow-md hover:shadow-lg disabled:cursor-not-allowed"
          >
            {loadingState === 'generating' ? <LoadingSpinner /> : <SparklesIcon className="w-5 h-5" />}
            <span className="ml-2">{generateButtonText()}</span>
          </button>

          <div className="space-y-2">
            <label htmlFor="additional-prompt" className="block text-sm font-medium text-gray-300">
              Modify Current UI (Instructions)
            </label>
            <textarea
              id="additional-prompt"
              rows={3}
              className="w-full p-3 bg-gray-700 border border-gray-600 rounded-md text-gray-200 placeholder-gray-400 focus:ring-purple-500 focus:border-purple-500 custom-scrollbar resize-y"
              placeholder="e.g., 'Change primary button to green', 'Add a search bar to the header'"
              value={additionalPrompt}
              onChange={(e) => setAdditionalPrompt(e.target.value)}
              disabled={loadingState !== 'idle' || !generatedHtml}
            />
          </div>

          <button
            onClick={handleModifyUi}
            disabled={!generatedHtml || !additionalPrompt.trim() || loadingState !== 'idle'}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-500 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-150 ease-in-out flex items-center justify-center shadow-md hover:shadow-lg disabled:cursor-not-allowed"
          >
            {loadingState === 'modifying' ? <LoadingSpinner /> : <EditIcon className="w-5 h-5" />}
            <span className="ml-2">{loadingState === 'modifying' ? 'Modifying...' : 'Modify UI with Prompt'}</span>
          </button>
          
          <TechStackSelectors
            cssFramework={selectedCssFramework}
            onCssFrameworkChange={setSelectedCssFramework}
            jsLibrary={selectedJsLibrary}
            onJsLibraryChange={setSelectedJsLibrary}
            templateStyle={selectedTemplateStyle}
            onTemplateStyleChange={setSelectedTemplateStyle}
            cdnLibraries={selectedCdnLibraries}
            onCdnLibrariesChange={setSelectedCdnLibraries}
            disabled={loadingState !== 'idle'}
          />

          {error && <ErrorDisplay message={error} />}
        </div>
        <div className="lg:w-2/3 flex flex-col">
          <UIRenderer 
            htmlContent={generatedHtml} 
            onInternalLinkClick={handleInternalLinkNavigate}
            isLoading={loadingState === 'navigating'}
            currentPath={currentPath}
            generationParams={currentGenerationParams}
            templateStyle={selectedTemplateStyle}
          />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default App;