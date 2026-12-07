import { useEffect, useRef, useState } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

let pdfJsPromise;

function loadPdfJs() {
  if (!pdfJsPromise) {
    pdfJsPromise = import("pdfjs-dist")
      .then((pdfjs) => {
        pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
        return pdfjs;
      })
      .catch((error) => {
        pdfJsPromise = null;
        throw error;
      });
  }

  return pdfJsPromise;
}

function getErrorMessage(error) {
  return error instanceof Error ? error.message : "The PDF could not be rendered.";
}

function useNearViewport(ref, rootRef = null, rootMargin = "500px") {
  const [isNearViewport, setIsNearViewport] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    if (typeof IntersectionObserver === "undefined") {
      setIsNearViewport(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setIsNearViewport(entry.isIntersecting),
      { root: rootRef?.current || null, rootMargin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, rootMargin, rootRef]);

  return isNearViewport;
}

export function PdfThumbnail({ src, srcSet, title, children }) {
  const [rendered, setRendered] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setRendered(false);
    setError("");
  }, [src]);

  return (
    <span
      className={`project-pdf-thumbnail${rendered ? " is-rendered" : ""}`}
      role={error ? "status" : undefined}
      aria-label={error ? `${title} PDF cover preview. First-page preview unavailable.` : undefined}
      title={error || undefined}
    >
      <span className="project-pdf-thumbnail__fallback">{children}</span>
      {src && !error && (
        <img
          className="project-pdf-thumbnail__image"
          src={src}
          srcSet={srcSet}
          sizes="(max-width: 430px) calc(100vw - 44px), 480px"
          alt=""
          loading="lazy"
          decoding="async"
          onLoad={() => setRendered(true)}
          onError={() => setError("PDF first-page image unavailable.")}
        />
      )}
      {error && <span className="project-pdf-thumbnail__error">PDF COVER</span>}
    </span>
  );
}

function PdfPage({ pdf, pageNumber, scrollRef, zoom, onError }) {
  const pageRef = useRef(null);
  const canvasRef = useRef(null);
  const [pageSize, setPageSize] = useState(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const isNearViewport = useNearViewport(pageRef, scrollRef);

  useEffect(() => {
    const scrollElement = scrollRef.current;
    if (!scrollElement) return undefined;

    const updateWidth = () => setContainerWidth(scrollElement.clientWidth);
    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(scrollElement);
    return () => observer.disconnect();
  }, [scrollRef]);

  useEffect(() => {
    if (!isNearViewport || !containerWidth) return undefined;

    let cancelled = false;
    let renderTask;

    async function renderPage() {
      try {
        const page = await pdf.getPage(pageNumber);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const fitScale = Math.max(1, containerWidth - 32) / baseViewport.width;
        const viewport = page.getViewport({ scale: fitScale * zoom });
        const canvas = canvasRef.current;
        if (!canvas) return;

        setPageSize({
          aspectRatio: `${baseViewport.width} / ${baseViewport.height}`,
        });
        const outputScale = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.ceil(viewport.width * outputScale);
        canvas.height = Math.ceil(viewport.height * outputScale);

        const context = canvas.getContext("2d", { alpha: false });
        if (!context) throw new Error("Canvas rendering is unavailable.");

        renderTask = page.render({
          canvas,
          canvasContext: context,
          viewport,
          background: "rgb(255, 255, 255)",
          transform: outputScale === 1 ? null : [outputScale, 0, 0, outputScale, 0, 0],
        });
        await renderTask.promise;
      } catch (renderError) {
        if (!cancelled) onError(pageNumber, getErrorMessage(renderError));
      }
    }

    void renderPage();
    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [containerWidth, isNearViewport, onError, pageNumber, pdf, zoom]);

  return (
    <div
      className="pdf-document-viewer__page"
      ref={pageRef}
      style={{
        aspectRatio: pageSize?.aspectRatio || "0.707",
        width: `${zoom * 100}%`,
      }}
      aria-label={`Page ${pageNumber}`}
    >
      {isNearViewport && (
        <canvas
          key={`${containerWidth}-${zoom}`}
          ref={canvasRef}
          aria-hidden="true"
        />
      )}
    </div>
  );
}

export function PdfDocumentViewer({ src, title }) {
  const scrollRef = useRef(null);
  const [documentState, setDocumentState] = useState({ pdf: null, error: "", loading: true });
  const [zoom, setZoom] = useState(1);
  const [pageError, setPageError] = useState("");

  useEffect(() => {
    let cancelled = false;
    let loadingTask;

    async function loadDocument() {
      try {
        const pdfjs = await loadPdfJs();
        if (cancelled) return;

        loadingTask = pdfjs.getDocument({
          url: src,
          rangeChunkSize: 65536,
          disableAutoFetch: true,
          disableStream: true,
        });
        const pdf = await loadingTask.promise;
        if (cancelled) return;

        setDocumentState({ pdf, error: "", loading: false });
      } catch (loadError) {
        if (!cancelled) {
          setDocumentState({ pdf: null, error: getErrorMessage(loadError), loading: false });
        }
      }
    }

    void loadDocument();
    return () => {
      cancelled = true;
      loadingTask?.destroy();
    };
  }, [src]);

  useEffect(() => {
    setZoom(1);
    setPageError("");
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [src]);

  const reportPageError = (pageNumber, message) => {
    setPageError(`Page ${pageNumber} could not be rendered: ${message}`);
  };

  return (
    <div className="pdf-document-viewer">
      <div className="pdf-document-viewer__toolbar" role="group" aria-label="PDF zoom controls">
        <button
          type="button"
          onClick={() => setZoom((current) => Math.max(0.6, Math.round((current - 0.2) * 100) / 100))}
          disabled={zoom <= 0.6}
          aria-label="Zoom out"
        >
          <Minus size={17} aria-hidden="true" />
        </button>
        <span aria-live="polite">{zoom === 1 ? "FIT WIDTH" : `${Math.round(zoom * 100)}%`}</span>
        <button
          type="button"
          onClick={() => setZoom((current) => Math.min(3, Math.round((current + 0.2) * 100) / 100))}
          disabled={zoom >= 3}
          aria-label="Zoom in"
        >
          <Plus size={17} aria-hidden="true" />
        </button>
        <button
          className="pdf-document-viewer__fit"
          type="button"
          onClick={() => setZoom(1)}
          aria-label="Fit PDF page to width"
        >
          <RotateCcw size={15} aria-hidden="true" />
          <span>FIT</span>
        </button>
      </div>
      <div
        className="pdf-document-viewer__scroll"
        ref={scrollRef}
        aria-label={`${title} pages`}
        aria-busy={documentState.loading}
      >
        {documentState.loading && (
          <div className="pdf-document-viewer__status" role="status">
            <span className="brochure-viewer__spinner" aria-hidden="true" />
            LOADING PDF
          </div>
        )}
        {documentState.error && (
          <p className="pdf-document-viewer__error" role="alert">
            Unable to display this PDF: {documentState.error}
          </p>
        )}
        {pageError && <p className="pdf-document-viewer__error" role="alert">{pageError}</p>}
        {documentState.pdf && (
          <div className="pdf-document-viewer__pages">
            {Array.from({ length: documentState.pdf.numPages }, (_, index) => (
              <PdfPage
                key={`${src}-${index + 1}`}
                pdf={documentState.pdf}
                pageNumber={index + 1}
                scrollRef={scrollRef}
                zoom={zoom}
                onError={reportPageError}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
