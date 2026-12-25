/**
 * Boots the published agent network in the #assistant section with the reference
 * browser runtime copied unchanged into /public/runtime.
 *
 * The runtime loads agent-manifest.json from this site's base, resolves
 * jeonse_guard.network.json, imports site-actions.js (website_* tools) and mounts its
 * own BYOK chat and settings UI. Everything runs in this tab. If the runtime or the
 * manifest cannot load, the checklist page still works and the status line says so.
 */

interface BootedRuntime {
  engine: {
    mockLLM?: boolean;
    publisherFundedLLM?: boolean;
    byokKey?: string;
  };
}

declare global {
  interface Window {
    __jeonseGuardRuntime?: BootedRuntime;
    __nsweb?: unknown;
  }
}

let started = false;

export async function startAssistant(): Promise<void> {
  if (started) return;
  started = true;

  const status = document.querySelector<HTMLElement>('#assistant-status');
  const root = document.querySelector('#agent-app');
  if (!root) return;

  // The site base: the folder that holds index.html, agent-manifest.json and runtime/.
  // Works for http://host/, http://host/index.html and a sub-path deployment.
  const siteBase = new URL('./', window.location.href).href;

  try {
    const runtimeUrl = new URL('runtime/index.js', siteBase).href;
    const runtime = (await import(/* @vite-ignore */ runtimeUrl)) as {
      boot: (selector: string, options: { originUrl: string; sandboxWorkerUrl: string }) => Promise<BootedRuntime>;
    };
    const booted = await runtime.boot('#agent-app', {
      originUrl: siteBase,
      sandboxWorkerUrl: new URL('runtime/sandbox-worker.js', siteBase).href,
    });
    window.__jeonseGuardRuntime = booted;

    const engine = booted.engine;
    const needsKey =
      !engine.mockLLM &&
      !engine.publisherFundedLLM &&
      (!engine.byokKey || engine.byokKey === 'demo');

    if (status) {
      status.textContent = needsKey
        ? 'The assistant needs your own AI provider key. Add it in ⚙ AI model settings below.'
        : 'Assistant connected. Ask in English or Korean.';
      status.dataset.state = needsKey ? 'needs-key' : 'ready';
    }
  } catch (error) {
    if (status) {
      status.textContent = 'The assistant could not load. You can still use the page directly.';
      status.dataset.state = 'failed';
    }
    console.error('Jeonse Guard assistant failed to start', error);
  }
}
