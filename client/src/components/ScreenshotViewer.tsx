interface ScreenshotViewerProps {
  url: string;
}

export function ScreenshotViewer({ url }: ScreenshotViewerProps) {
  return (
    <div className="screenshot-viewer">
      <h3>Purchase Proof</h3>
      <img src={url} alt="Checkout completion screenshot" className="screenshot-image" />
    </div>
  );
}
