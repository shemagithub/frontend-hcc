import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Dialog, DialogContent } from '@/ui/dialog';
import { Icon } from '@/components/icon';
import { Button } from '@/ui/button';
import { cn } from '@/utils';

interface ImageViewerContextType {
	openViewer: (imageSrc: string, alt?: string) => void;
	closeViewer: () => void;
}

const ImageViewerContext = createContext<ImageViewerContextType | undefined>(undefined);

export const useImageViewer = () => {
	const context = useContext(ImageViewerContext);
	if (!context) {
		throw new Error('useImageViewer must be used within ImageViewerProvider');
	}
	return context;
};

interface ImageViewerProviderProps {
	children: ReactNode;
}

export const ImageViewerProvider: React.FC<ImageViewerProviderProps> = ({ children }) => {
	const [isOpen, setIsOpen] = useState(false);
	const [imageSrc, setImageSrc] = useState<string>('');
	const [alt, setAlt] = useState<string>('');

	const openViewer = (src: string, altText?: string) => {
		setImageSrc(src);
		setAlt(altText || 'Image');
		setIsOpen(true);
	};

	const closeViewer = () => {
		setIsOpen(false);
		setImageSrc('');
		setAlt('');
	};

	return (
		<ImageViewerContext.Provider value={{ openViewer, closeViewer }}>
			{children}
			<Dialog open={isOpen} onOpenChange={setIsOpen}>
				<DialogContent className="max-w-[95vw] max-h-[95vh] p-0 bg-black/95 border-none">
					<div className="relative w-full h-full flex items-center justify-center">
						{/* Close Button */}
						<Button
							variant="ghost"
							size="icon"
							className="absolute top-4 right-4 z-50 bg-black/50 hover:bg-black/70 text-white rounded-full"
							onClick={closeViewer}
						>
							<Icon icon="solar:close-circle-bold-duotone" size={24} />
						</Button>

						{/* Image */}
						<img
							src={imageSrc}
							alt={alt}
							className="max-w-full max-h-[95vh] object-contain"
							onClick={(e) => e.stopPropagation()}
						/>

						{/* Download Button */}
						<Button
							variant="ghost"
							size="icon"
							className="absolute bottom-4 right-4 z-50 bg-black/50 hover:bg-black/70 text-white rounded-full"
							onClick={() => {
								const link = document.createElement('a');
								link.href = imageSrc;
								link.download = alt || 'image';
								link.target = '_blank';
								link.click();
							}}
							title="Download image"
						>
							<Icon icon="solar:download-bold-duotone" size={24} />
						</Button>
					</div>
				</DialogContent>
			</Dialog>
		</ImageViewerContext.Provider>
	);
};

// Hook to get the image viewer functions (alias for useImageViewer)
export const useImageViewController = () => {
	return useImageViewer();
};

// Backward compatibility alias
export const useClickableImage = useImageViewController;

// Higher-order component to wrap images
export const ClickableImage: React.FC<{
	src: string | undefined | null;
	alt?: string;
	className?: string;
	style?: React.CSSProperties;
	children?: ReactNode;
}> = ({ src, alt, className, style, children }) => {
	const { openViewer } = useImageViewer();

	if (!src) {
		return <>{children}</>;
	}

	const handleClick = (e: React.MouseEvent) => {
		e.stopPropagation();
		openViewer(src, alt);
	};

	return (
		<div
			onClick={handleClick}
			className={cn('cursor-pointer hover:opacity-90 transition-opacity', className)}
			style={{ cursor: 'pointer', ...style }}
		>
			{children || <img src={src} alt={alt} className="w-full h-full object-contain" />}
		</div>
	);
};

