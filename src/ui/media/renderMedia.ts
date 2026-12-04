import { reloadForNewVersion } from '../../utils/staleVersion';
import { copy } from '../../content/copy';
import type { Exhibit } from '../../content/types';

export interface RenderedMedia {
  /** Resolves once the media is in place (module loaded, image decoded…). */
  ready: Promise<void>;
  /** Frees everything: stops video, removes iframe, unmounts modules. */
  cleanup(): void;
}

let uid = 0;

/**
 * Renders an exhibit's media into `host`. Heavy media is only created here,
 * when the exhibit opens, and released by `cleanup()` when it closes.
 */
export function renderMedia(
  host: HTMLElement,
  exhibit: Exhibit,
  ctx: { reducedMotion: boolean },
): RenderedMedia {
  const media = exhibit.media;
  host.dataset.mediaType = media.type;

  switch (media.type) {
    case 'image': {
      const img = document.createElement('img');
      img.className = 'media-image';
      img.alt = media.alt;
      img.decoding = 'async';
      img.src = media.src;
      host.append(img);
      return {
        ready: img.decode ? img.decode().catch(() => undefined) : Promise.resolve(),
        cleanup: () => img.remove(),
      };
    }

    case 'video': {
      const descriptionId = `media-desc-${++uid}`;
      const video = document.createElement('video');
      video.className = 'media-video';
      video.controls = true;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = 'metadata';
      if (media.poster) video.poster = media.poster;
      video.setAttribute('aria-describedby', descriptionId);
      video.src = media.src;
      const description = document.createElement('p');
      description.id = descriptionId;
      description.className = 'visually-hidden';
      description.textContent = media.description;
      host.append(video, description);
      if (!ctx.reducedMotion) void video.play?.()?.catch(() => undefined);
      return {
        ready: Promise.resolve(),
        cleanup: () => {
          video.pause();
          video.removeAttribute('src');
          video.load();
          video.remove();
          description.remove();
        },
      };
    }

    case 'interactive': {
      const iframe = document.createElement('iframe');
      iframe.className = 'media-frame';
      iframe.title = media.title;
      iframe.src = media.src;
      // Scripts only: the embedded page cannot reach the museum or the visitor's data.
      iframe.setAttribute('sandbox', 'allow-scripts');
      iframe.setAttribute('referrerpolicy', 'no-referrer');
      host.append(iframe);
      return { ready: Promise.resolve(), cleanup: () => iframe.remove() };
    }

    case 'game':
    case 'component': {
      const container = document.createElement('div');
      container.className = 'media-module';
      container.setAttribute('role', 'region');
      container.setAttribute('aria-label', media.label);
      const status = document.createElement('p');
      status.className = 'media-status';
      status.textContent = copy.mediaLoading;
      container.append(status);
      host.append(container);

      let unmount: (() => void) | null = null;
      let cancelled = false;
      const ready = media
        .load()
        .then((module) => {
          if (cancelled) return;
          status.remove();
          unmount = module.mount(container, { exhibit, reducedMotion: ctx.reducedMotion });
        })
        .catch((error: unknown) => {
          console.warn(`Exhibit ${exhibit.id} failed to load`, error);
          if (reloadForNewVersion()) return;
          status.textContent = copy.mediaError;
        });
      return {
        ready,
        cleanup: () => {
          cancelled = true;
          unmount?.();
          container.remove();
        },
      };
    }
  }
}
