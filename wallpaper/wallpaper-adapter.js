/* AKA KOI — local Wallpaper Engine adapter. No network dependencies. */

(() => {

  'use strict';

  const settings = {

    fishcount: 20, swimspeed: 1, glow: 1, chroma: 1, grain: 1,

    grid: true, scanlines: true, interaction: true, quality: 'balanced',

    showlogo: true, renderstyle: 'hybrid', rarevisitors: true, sharkspecies: 'mixed', visitorinterval: 40, retrofinish: 'phosphor', waterwaves: true, lightmode: false, fishcolor: '0.8862745098 0.1882352941 0.2'

  };

  let engine = null;

  const host = window.AkaKoiHost = { settings, fps: 30, paused: false, isWallpaperEngine: false,

    connect(value) {

      engine = value;

      engine.setSettings({ ...settings });

      engine.setFPS(host.fps);

      engine.setPaused(host.paused);

    }

  };

  const numeric = { fishcount: [8,40], swimspeed: [.4,1.8], glow: [0,1.5], chroma: [0,1.5], grain: [0,1.5], visitorinterval: [40,900] };

  const booleans = ['grid','scanlines','interaction','showlogo','rarevisitors','waterwaves','lightmode'];

  window.wallpaperPropertyListener = {

    applyUserProperties(properties) {

      host.isWallpaperEngine = true;

      if (!properties || typeof properties !== 'object') return;

      const changes = {};

      for (const [key, range] of Object.entries(numeric)) {

        if (!properties[key] || properties[key].value === null || properties[key].value === '') continue;

        const value = Number(properties[key].value);

        if (!Number.isFinite(value)) continue;

        changes[key] = Math.max(range[0], Math.min(range[1], key === 'fishcount' ? Math.round(value) : value));

      }

      for (const key of booleans) {

        if (!properties[key]) continue;

        const value = properties[key].value;

        if ([true,false,1,0,'true','false'].includes(value)) changes[key] = value === true || value === 1 || value === 'true';

      }

      if (properties.quality && ['eco','balanced','high'].includes(properties.quality.value)) changes.quality = properties.quality.value;

      if (properties.renderstyle && ['ascii','pixels','hybrid','circles'].includes(properties.renderstyle.value)) changes.renderstyle = properties.renderstyle.value;

      if (properties.sharkspecies && ['mixed','hammerhead','mako','tiger','manta'].includes(properties.sharkspecies.value)) changes.sharkspecies = properties.sharkspecies.value;

      if(properties.retrofinish&&['phosphor','crt'].includes(properties.retrofinish.value))changes.retrofinish=properties.retrofinish.value;
      if(properties.fishcolor&&typeof properties.fishcolor.value==='string'){
        const channels=properties.fishcolor.value.trim().split(/\s+/).map(Number);
        if(channels.length===3&&channels.every(Number.isFinite))changes.fishcolor=channels.map(v=>Math.max(0,Math.min(1,v))).join(' ');
      }
      Object.assign(settings, changes);

      if (engine) engine.setSettings(changes);

    },

    applyGeneralProperties(properties) {

      host.isWallpaperEngine = true;

      if (!properties || !Object.prototype.hasOwnProperty.call(properties, 'fps')) return;

      if (properties.fps === null || properties.fps === '') return;

      const fps = Number(properties.fps);

      if (!Number.isFinite(fps) || fps < 0) return;

      host.fps = Math.min(240, fps);

      if (engine) engine.setFPS(host.fps);

    },

    setPaused(value) {

      host.isWallpaperEngine = true;

      if (![true,false,1,0,'true','false'].includes(value)) return;

      host.paused = value === true || value === 1 || value === 'true';

      if (engine) engine.setPaused(host.paused);

    }

  };

})();

