import { useEffect, useState } from "react";
import { ArrowUpRight, Play, Volume2 } from "lucide-react";
import MediaImage from "./MediaImage.jsx";
import { mediaFallbackImage } from "../data/portfolio.js";

function resolveVideoSource(videoUrl) {
  if (!videoUrl) return { type: "empty" };

  let url;
  try {
    url = new URL(videoUrl, window.location.origin);
  } catch {
    return { type: "invalid" };
  }

  const host = url.hostname.toLowerCase();
  const youtubeHosts = new Set([
    "youtu.be",
    "youtube.com",
    "www.youtube.com",
    "m.youtube.com",
    "youtube-nocookie.com",
    "www.youtube-nocookie.com",
  ]);
  const vimeoHosts = new Set(["vimeo.com", "www.vimeo.com", "player.vimeo.com"]);

  if (youtubeHosts.has(host)) {
    const pathId = url.pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})/);
    const videoId = host === "youtu.be"
      ? url.pathname.slice(1).match(/^[A-Za-z0-9_-]{11}/)?.[0]
      : pathId?.[1] || url.searchParams.get("v");

    return videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId)
      ? {
          type: "embed",
          src: `https://www.youtube-nocookie.com/embed/${videoId}?controls=1&autoplay=0&mute=0&playsinline=1`,
        }
      : { type: "invalid" };
  }

  if (vimeoHosts.has(host)) {
    const videoId = url.pathname.match(/^\/(?:video\/)?(\d+)(?:\/|$)/)?.[1];
    return videoId
      ? {
          type: "embed",
          src: `https://player.vimeo.com/video/${videoId}?controls=1&autoplay=0&muted=0`,
        }
      : { type: "invalid" };
  }

  const isSameOrigin = url.origin === window.location.origin;
  const isLocalHost = host === "localhost" || host === "127.0.0.1";
  if (url.protocol === "https:" || (url.protocol === "http:" && (isSameOrigin || isLocalHost))) {
    return { type: "file", src: url.href };
  }

  return { type: "invalid" };
}

function PlaceholderPlayer({ project }) {
  return (
    <div className="project-media__placeholder">
      <MediaImage
        src={project.thumbnail || mediaFallbackImage}
        alt={project.thumbnail ? `${project.title} video poster` : ""}
        fallbackAlt={`${project.title} poster unavailable`}
      />
      <span className="project-media__placeholder-label">
        {project.placeholderLabel || "VIDEO PLACEHOLDER"}
      </span>
      {project.placeholderMessage && (
        <span className="project-media__empty-message">{project.placeholderMessage}</span>
      )}
      <div className="project-media__controls" role="group" aria-label="Video controls unavailable">
        <button type="button" disabled aria-label="Play, video not provided">
          <Play size={15} fill="currentColor" aria-hidden="true" />
        </button>
        <span className="project-media__time">00:00</span>
        <span className="project-media__track" aria-hidden="true"><span /></span>
        <span className="project-media__time">00:00</span>
        <button type="button" disabled aria-label="Volume, video not provided">
          <Volume2 size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function UnavailablePlayer({ project, message }) {
  return (
    <div
      className="project-media__unavailable"
      role="alert"
      style={{ aspectRatio: project.size === "project-card--portrait" ? "9 / 16" : "16 / 9" }}
    >
      <MediaImage
        className="project-media__unavailable-poster"
        src={project.thumbnail || mediaFallbackImage}
        alt={project.thumbnailAlt || ""}
        fallbackAlt={`${project.title} poster unavailable`}
      />
      <div className="project-media__unavailable-copy">
        <span>VIDEO UNAVAILABLE</span>
        <p>{message}</p>
      </div>
    </div>
  );
}

export default function ProjectMedia({ project }) {
  const [embedLoaded, setEmbedLoaded] = useState(false);
  const [mediaFailed, setMediaFailed] = useState(false);
  const [videoLoading, setVideoLoading] = useState(true);
  const [loadedImageSource, setLoadedImageSource] = useState(null);
  const imageSource = project.image || project.thumbnail || mediaFallbackImage;
  const media = resolveVideoSource(project.videoUrl);

  useEffect(() => {
    setEmbedLoaded(false);
    setMediaFailed(false);
    setVideoLoading(true);
  }, [project.id, project.videoUrl, project.image, project.thumbnail]);

  if (project.mediaType === "image") {
    return (
      <div
        className={`project-media__image ${project.size || ""}`}
        role="img"
        aria-label={project.imageAlt || project.thumbnailAlt || `${project.title} artwork`}
        style={project.aspectRatio ? { aspectRatio: project.aspectRatio } : undefined}
      >
        <MediaImage
          src={imageSource}
          alt=""
          fallbackAlt=""
          loading="eager"
          decoding="async"
          onLoad={() => setLoadedImageSource(imageSource)}
        />
        {loadedImageSource !== imageSource && (
          <div className="project-media__loading" role="status" aria-live="polite">
            <span className="project-media__loading-mark" aria-hidden="true" />
            <span>Loading artwork</span>
          </div>
        )}
      </div>
    );
  }

  if (media.type === "empty") {
    return <PlaceholderPlayer project={project} />;
  }

  if (media.type === "invalid") {
    return <UnavailablePlayer project={project} message="This video source is not supported." />;
  }

  if (mediaFailed) {
    return (
      <UnavailablePlayer
        project={project}
        message="This video is temporarily unavailable."
      />
    );
  }

  if (media.type === "embed" && !embedLoaded) {
    return (
      <div className="project-media__external">
        <MediaImage
          src={project.thumbnail || mediaFallbackImage}
          alt={project.thumbnail ? `${project.title} video poster` : ""}
          fallbackAlt={`${project.title} poster unavailable`}
        />
        <button type="button" onClick={() => setEmbedLoaded(true)}>
          Load external video player
          <ArrowUpRight size={17} aria-hidden="true" />
        </button>
        <span>Playback will not start until you press play in the player.</span>
      </div>
    );
  }

  if (media.type === "embed") {
    return (
      <iframe
        className="project-media__iframe"
        src={media.src}
        title={`${project.title} video`}
        allow="encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    );
  }

  return (
    <div className="project-media__file">
      <video
        className="project-media__video"
        src={media.src}
        poster={project.thumbnail || mediaFallbackImage}
        controls
        playsInline
        preload="metadata"
        aria-label={`${project.title} video`}
        onLoadStart={() => setVideoLoading(true)}
        onLoadedMetadata={() => setVideoLoading(false)}
        onCanPlay={() => setVideoLoading(false)}
        onWaiting={() => setVideoLoading(true)}
        onPlaying={() => setVideoLoading(false)}
        onError={() => {
          setVideoLoading(false);
          setMediaFailed(true);
        }}
      >
        Your browser does not support HTML video.
      </video>
      {videoLoading && (
        <div className="project-media__loading" role="status" aria-live="polite">
          <span className="project-media__loading-mark" aria-hidden="true" />
          <span>Loading video</span>
        </div>
      )}
    </div>
  );
}
