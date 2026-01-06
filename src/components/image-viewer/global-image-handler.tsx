import { useEffect } from 'react';
import { useImageViewController } from './index';

/**
 * Global image click handler that makes all images on the page clickable
 * Add this component to any page to enable full-screen viewing for all images
 */
export const GlobalImageHandler: React.FC = () => {
	const { openViewer } = useImageViewController();

	useEffect(() => {
		const handleImageClick = (e: MouseEvent) => {
			const target = e.target as HTMLElement;
			
			// Check if the clicked element is an image or contains an image
			let img: HTMLImageElement | null = null;
			
			if (target.tagName === 'IMG') {
				img = target as HTMLImageElement;
			} else {
				// Check if the clicked element is inside an image
				const imgElement = target.closest('img');
				if (imgElement) {
					img = imgElement;
				}
			}

			if (img && img.src) {
				// Skip if image is already in a dialog/modal
				if (img.closest('[role="dialog"]') || img.closest('.dialog') || img.closest('[data-dialog]')) {
					return;
				}

				// Skip if image has data-no-viewer attribute
				if (img.hasAttribute('data-no-viewer')) {
					return;
				}

				// Skip if image or parent has an onClick handler (let existing handlers work)
				if (img.onclick || target.onclick || target.closest('[onclick]')) {
					return;
				}

				// Skip if image is inside a button or link
				if (target.closest('button') || target.closest('a')) {
					return;
				}

				// Skip very small images (likely icons)
				if (img.width < 50 && img.height < 50) {
					return;
				}

				e.preventDefault();
				e.stopPropagation();
				
				const alt = img.alt || img.getAttribute('alt') || 'Image';
				openViewer(img.src, alt);
			}
		};

		// Add click listener to document
		document.addEventListener('click', handleImageClick, true);

		return () => {
			document.removeEventListener('click', handleImageClick, true);
		};
	}, [openViewer]);

	return null;
};

