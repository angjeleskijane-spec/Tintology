import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Film, Palette, RotateCcw, AlertCircle, ExternalLink, Download, Maximize2, Minimize2 } from 'lucide-react';
import type { SiteContent } from './siteContent';
import { WRAP_PRODUCTS, WRAP_BRAND_ORDER } from './ProductCatalog';

type ServiceMode = 'windows' | 'wrap';
type GlassZone = 'combined';

interface CarModel {
  id: string;
  brand: string;
  model: string;
  category: 'coupe' | 'sedan' | 'suv' | 'hatchback';
  uid: string;
  author: string;
  license: string;
  source: string;
}

const ARCHIVED_CAR_MODELS: CarModel[] = [
  // Confirmed retained models from the user's approved vehicle list.
  { id: 'ford-mustang', brand: 'Ford', model: 'Mustang (Improved)', category: 'coupe', uid: '88775b874f094f9eb946d198cf851786', author: 'WolfGames36', license: 'CC BY', source: 'https://sketchfab.com/3d-models/ford-mustang--improved-88775b874f094f9eb946d198cf851786' },
  { id: 'nissan-gtr', brand: 'Nissan', model: 'GT-R R35', category: 'coupe', uid: '51c912a8310c4e00a82ad7673d84228a', author: 'Ciasny', license: 'CC BY', source: 'https://sketchfab.com/3d-models/nissan-gtr-r35-51c912a8310c4e00a82ad7673d84228a' },
  { id: 'audi-a4', brand: 'Audi', model: 'A4 (B5)', category: 'sedan', uid: 'b5861ddefcb8478b858b3150aa44cd7f', author: 'MMC Works', license: 'CC BY', source: 'https://sketchfab.com/models/b5861ddefcb8478b858b3150aa44cd7f' },
  { id: 'porsche-911-930', brand: 'Porsche', model: '911 (930) Turbo', category: 'coupe', uid: '8568d9d14a994b9cae59499f0dbed21e', author: 'Lionsharp Studios', license: 'CC BY', source: 'https://sketchfab.com/3d-models/free-1975-porsche-911-930-turbo-8568d9d14a994b9cae59499f0dbed21e' },
  { id: 'lamborghini-huracan', brand: 'Lamborghini', model: 'Huracán LP 610-4', category: 'coupe', uid: '4b7b162bcb4f48849f30b1c25b3102a3', author: 'MdMahib', license: 'CC BY', source: 'https://sketchfab.com/3d-models/lamborghini-huracan-lp-6104-2014-4b7b162bcb4f48849f30b1c25b3102a3' },

  // Restored models previously approved by the user. Material calibration must be checked per model.
  { id: 'audi-rs6-avant', brand: 'Audi', model: 'RS6 Avant (2020)', category: 'sedan', uid: '980dbda2cbbb4bae8decaed2fa80aa0c', author: 'Ddiaz Design', license: 'CC BY-NC-SA (verify)', source: 'https://sketchfab.com/3d-models/2020-audi-rs6-avant-980dbda2cbbb4bae8decaed2fa80aa0c' },
  { id: 'mercedes-g63-2025', brand: 'Mercedes-Benz', model: 'G-Class AMG G 63 (2025)', category: 'suv', uid: 'f583b5bfc17346c08573dc4f1edebefe', author: 'Ddiaz Design', license: 'CC BY-NC (verify)', source: 'https://sketchfab.com/3d-models/2025-mercedes-benz-g-class-amg-g-63-f583b5bfc17346c08573dc4f1edebefe' },
  { id: 'vw-golf-gti-mk2', brand: 'Volkswagen', model: 'Golf GTI MK2 (1992)', category: 'hatchback', uid: '1fb8f26b105445fbaa98ca2577f7067e', author: 'Ddiaz Design', license: 'CC BY-NC-SA (verify)', source: 'https://sketchfab.com/3d-models/1992-volkswagen-golf-gti-mk2-1fb8f26b105445fbaa98ca2577f7067e' },
  { id: 'vw-passat-pro-2025', brand: 'Volkswagen', model: 'Passat Pro 380TSI (2025)', category: 'sedan', uid: '92115be13e984f42926e67057e969fd7', author: 'Ddiaz Design', license: 'Verify original Sketchfab license', source: 'https://sketchfab.com/search?q=2025%20Volkswagen%20Passat%20Pro%20380TSI%202.0T&type=models' },
  { id: 'fiat-tipo-2021', brand: 'Fiat', model: 'Tipo 5-Door (2021)', category: 'hatchback', uid: '8511790219664c84807777c53c82c9e0', author: 'Sketchfab creator', license: 'Verify on Sketchfab', source: 'https://sketchfab.com/3d-models/fiat-tipo-5door-2021-8511790219664c84807777c53c82c9e0' },

  // Ten new Sketchfab candidates requested by the user. Add first; calibrate and filter only after testing.
  { id: 'citroen-c3-2020', brand: 'Citroën', model: 'C3 (2020)', category: 'hatchback', uid: 'c3caaa231ed34ad9bb9367a5cf760097', author: 'Sketchfab creator', license: 'Verify on Sketchfab', source: 'https://sketchfab.com/3d-models/citroen-c3-2020-c3caaa231ed34ad9bb9367a5cf760097' },
  { id: 'opel-corsa-gsi-2019', brand: 'Opel', model: 'Corsa GSi (2019)', category: 'hatchback', uid: 'fdadf75ad03c42d0b7e81dd056869228', author: 'Sketchfab creator', license: 'Verify on Sketchfab', source: 'https://sketchfab.com/3d-models/opel-corsa-gsi-2019-fdadf75ad03c42d0b7e81dd056869228' },
  { id: 'opel-insignia-2020', brand: 'Opel', model: 'Insignia Grand Sport (2020)', category: 'sedan', uid: '03daad120187448998ae2bd5fd964237', author: 'Sketchfab creator', license: 'Verify on Sketchfab', source: 'https://sketchfab.com/3d-models/opel-insignia-grand-sport-2020-03daad120187448998ae2bd5fd964237' },
  { id: 'opel-grandland-x-2019', brand: 'Opel', model: 'Grandland X (2019)', category: 'suv', uid: '88da47dec6b04feaa89b24384d6ce9b0', author: 'Sketchfab creator', license: 'Verify on Sketchfab', source: 'https://sketchfab.com/3d-models/opel-grandland-x-2019-88da47dec6b04feaa89b24384d6ce9b0' },
  { id: 'audi-s3-2007', brand: 'Audi', model: 'S3 (2007)', category: 'hatchback', uid: '6cfe7fdcb8ea43699ee11049057706ea', author: 'Sketchfab creator', license: 'Verify on Sketchfab', source: 'https://sketchfab.com/3d-models/2007-audi-s3-6cfe7fdcb8ea43699ee11049057706ea' },

  // Verified CC BY models added to expand the simulator with common, everyday cars.
  { id: 'skoda-octavia-2005', brand: 'Škoda', model: 'Octavia (2005)', category: 'sedan', uid: 'c31169ccfd354b6c9b6f09964c113ae3', author: 'tonielpro520', license: 'CC BY', source: 'https://sketchfab.com/3d-models/2005-skoda-octavia-c31169ccfd354b6c9b6f09964c113ae3' },
  { id: 'vw-golf-7-mk7', brand: 'Volkswagen', model: 'Golf 7 MK7', category: 'hatchback', uid: '3c86d324d56f4027b08cbd7ba5f10bbb', author: 'DR1KING100K', license: 'CC BY', source: 'https://sketchfab.com/3d-models/volkswagen-golf-7-mk7-3c86d324d56f4027b08cbd7ba5f10bbb' },
  { id: 'honda-civic-ek9', brand: 'Honda', model: 'Civic Type R EK9', category: 'hatchback', uid: 'b9604dd71c6546ec842702682019492a', author: 'tiedtke', license: 'CC BY', source: 'https://sketchfab.com/3d-models/honda-civic-type-r-98-free-asset-b9604dd71c6546ec842702682019492a' },
  { id: 'toyota-supra-mk4', brand: 'Toyota', model: 'Supra MK4', category: 'coupe', uid: '694c9f59f7494c0eae747828562a6a55', author: 'Blue3D', license: 'CC BY', source: 'https://sketchfab.com/3d-models/toyota-supra-694c9f59f7494c0eae747828562a6a55' },
  { id: 'range-rover-l405', brand: 'Land Rover', model: 'Range Rover (L405)', category: 'suv', uid: '69710b943776432b9f7b9f75842c15ff', author: 'Sloftm_Carz', license: 'CC BY', source: 'https://sketchfab.com/3d-models/range-rover-l405-69710b943776432b9f7b9f75842c15ff' },
  { id: 'mazda-rx7-fc', brand: 'Mazda', model: 'RX-7 FC (1985)', category: 'coupe', uid: 'a8fda6c208b147b6a6344b64a3292d8c', author: 'Res1n', license: 'CC BY', source: 'https://sketchfab.com/3d-models/1985-mazda-rx-7-mk2-fc-coupe-a8fda6c208b147b6a6344b64a3292d8c' },
];

// Mustang Improved remains first and untouched. Every other candidate is individually calibrated after live material inspection.
const APPROVED_CAR_MODEL_ORDER = [
  'audi-rs6-avant', 'skoda-octavia-2005', 'vw-golf-7-mk7', 'honda-civic-ek9',
  'toyota-supra-mk4', 'range-rover-l405', 'mazda-rx7-fc', 'ford-mustang',
  'nissan-gtr', 'audi-a4', 'porsche-911-930', 'lamborghini-huracan',
  'mercedes-g63-2025', 'vw-golf-gti-mk2', 'vw-passat-pro-2025', 'fiat-tipo-2021',
  'citroen-c3-2020', 'opel-corsa-gsi-2019', 'opel-insignia-2020', 'opel-grandland-x-2019',
  'audi-s3-2007',
];

const CAR_MODELS: CarModel[] = APPROVED_CAR_MODEL_ORDER.flatMap((id) =>
  ARCHIVED_CAR_MODELS.filter((car) => car.id === id),
);

const VLT_OPTIONS = [30, 50, 65, 85, 95];
const BASE_GLASS_DARKNESS = 18;
const WRAP_FINISHES = [
  { id: 'gloss', label: 'Gloss / Сјај', roughness: 0.18, metalness: 0.18 },
  { id: 'highGloss', label: 'High Gloss / Висок сјај', roughness: 0.08, metalness: 0.16 },
  { id: 'satin', label: 'Satin / Сатен', roughness: 0.42, metalness: 0.16 },
  { id: 'matte', label: 'Matte / Мат', roughness: 0.78, metalness: 0.04 },
  { id: 'metallic', label: 'Metallic / Металик', roughness: 0.24, metalness: 0.72 },
  { id: 'texture', label: 'Texture / Текстура', roughness: 0.58, metalness: 0.22 },
  { id: 'colorflip', label: 'Color Flip / Промена на нијанса', roughness: 0.22, metalness: 0.88 },
  { id: 'chrome', label: 'Chrome / Хром', roughness: 0.08, metalness: 0.96 },
];
const WRAP_COLORS = [
  { label: 'Black', color: '#111318' }, { label: 'Black Metallic', color: '#252a31' },
  { label: 'Anthracite', color: '#41464c' }, { label: 'Nardo Grey', color: '#777d83' },
  { label: 'White', color: '#e7e8e8' }, { label: 'Pearl White', color: '#eee9df' },
  { label: 'White Aluminum', color: '#c4c7c9' }, { label: 'Silver', color: '#aeb4bb' },
  { label: 'Liquid Copper', color: '#b96a3d' }, { label: 'Hot Rod Red', color: '#c51c2c' },
  { label: 'Dragon Fire Red', color: '#b51d2b' }, { label: 'Smoldering Red', color: '#922936' },
  { label: 'Vampire Red', color: '#681d2a' }, { label: 'Bright Orange', color: '#ef6a24' },
  { label: 'Sunflower Yellow', color: '#e8bd20' }, { label: 'Lucid Yellow', color: '#d7dc22' },
  { label: 'Envy Green', color: '#477b36' }, { label: 'Light Green', color: '#8ebd62' },
  { label: 'Key West', color: '#409889' }, { label: 'Atomic Teal', color: '#00a6a5' },
  { label: 'Midnight Blue', color: '#182a4c' }, { label: 'Intense Blue', color: '#173d8b' },
  { label: 'Blue Fire', color: '#1457a6' }, { label: 'Blue Raspberry', color: '#1477a5' },
  { label: 'Perfect Blue', color: '#315fb6' }, { label: 'Indigo', color: '#333c63' },
  { label: 'Pine Green', color: '#244b39' }, { label: 'Military Green', color: '#62694a' },
  { label: 'Carbon Fiber Black', color: '#202329' }, { label: 'Brushed Titanium', color: '#747a80' },
  { label: 'Chameleon Purple', color: '#6653a8' },
];

// Short palette for the smaller part pickers (mirrors, roof, chrome, spoiler,
// wheels). The full wrap catalogue stays on the body selector only, because a
// few basic colours are enough for trim parts and keep the panel compact.
const BASIC_COLORS = [
  { label: 'Црна', color: '#000000' },
  { label: 'Бела', color: '#f2f3f4' },
  { label: 'Сива', color: '#4a4e54' },
  { label: 'Сребрена', color: '#aeb4bb' },
  { label: 'Црвена', color: '#c51c2c' },
  { label: 'Сина', color: '#1457a6' },
  { label: 'Карбон', color: '#202329' },
];

function colorLabel(color: string) {
  return (BASIC_COLORS.find((c) => c.color === color) || WRAP_COLORS.find((c) => c.color === color))?.label || color;
}

// Restore saved part colour. Keep any valid hex so we never silently discard
// the user's choice (that made controls look "broken"). The selects show the
// short BASIC_COLORS palette; if an older full-palette value was saved we still
// restore it and add it to the select as a hidden/extra option via the value.
function readPartColor(key: string) {
  try {
    const value = window.localStorage.getItem(key) || '';
    return /^#[0-9a-fA-F]{6}$/.test(value) ? value : '';
  } catch { return ''; }
}

type SketchfabMaterial = { name: string; stateSetID: number; channels: Record<string, any>; [key: string]: any };
type SketchfabApi = {
  start: () => void;
  stop?: () => void;
  addEventListener: (event: string, callback: (...args: any[]) => void) => void;
  getMaterialList: (callback: (error: any, materials: SketchfabMaterial[]) => void) => void;
  getNodeMap: (callback: (error: any, nodes: any[]) => void) => void;
  createMaterial: (material: SketchfabMaterial, callback: (error: any, created: SketchfabMaterial) => void) => void;
  assignMaterial: (node: any, materialId: string | number, callback?: (error?: any) => void) => void;
  setMaterial: (material: SketchfabMaterial, callback?: (error?: any) => void) => void;
  getScreenShot?: (width: number, height: number, callback: (error: any, data: string) => void) => void;
};
declare global { interface Window { Sketchfab?: new (iframe: HTMLIFrameElement) => { init: (uid: string, options: any) => void } } }

function loadSketchfabScript() {
  return new Promise<void>((resolve, reject) => {
    if (window.Sketchfab) return resolve();
    const existing = document.querySelector<HTMLScriptElement>('script[data-sketchfab-api="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => { existing.remove(); reject(new Error('Sketchfab API не може да се вчита.')); }, { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js';
    script.async = true;
    script.dataset.sketchfabApi = 'true';
    script.onload = () => resolve();
    script.onerror = () => { script.remove(); reject(new Error('Не успеавме да ја вчитаме 3D платформата. Провери ја интернет-врската.')); };
    document.head.appendChild(script);
  });
}

function isBlackWrapColor(hex: string) { return /^#0{6}$/i.test(hex); }

// Paint a painted body panel with a target color and finish. Shared by the
// main body, mirror housings and the roof so every part blends consistently
// with the existing wrap rendering.
function paintSurfaceMaterial(original: SketchfabMaterial, color: string, finish: { roughness: number; metalness: number }) {
  const updated = JSON.parse(JSON.stringify(original)) as SketchfabMaterial;
  updated.channels = updated.channels || {};
  const key = materialColorChannel(updated);
  const old = updated.channels[key] || {};
  const target = rgb(color);
  const base = Array.isArray(old.color) && old.color.length >= 3 ? old.color : [1, 1, 1];
  updated.channels[key] = { ...old, enable: true, color: base.slice(0, 3).map((v: number, i: number) => Math.max(0, Math.min(1, isBlackWrapColor(color) ? target[i] : v * 0.08 + target[i] * 0.92))) };
  updated.channels.RoughnessPBR = { ...(updated.channels.RoughnessPBR || {}), enable: true, factor: finish.roughness };
  updated.channels.MetalnessPBR = { ...(updated.channels.MetalnessPBR || {}), enable: true, factor: finish.metalness };
  return updated;
}
function rgb(hex: string): number[] {
  const clean = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(clean.slice(i, i + 2), 16) / 255);
}
function materialColorChannel(material: SketchfabMaterial) {
  return material.channels?.AlbedoPBR ? 'AlbedoPBR' : material.channels?.DiffusePBR ? 'DiffusePBR' : material.channels?.DiffuseColor ? 'DiffuseColor' : 'AlbedoPBR';
}
function setMaterialTint(original: SketchfabMaterial, color: string, options: { roughness?: number; metalness?: number; blend?: number; opacity?: number } = {}) {
  const material = JSON.parse(JSON.stringify(original)) as SketchfabMaterial;
  material.channels = material.channels || {};
  // Sketchfab models do not always expose a color channel. Some glazing
  // materials expose only AlphaMask/Opacity/Specular channels; writing into a
  // missing fallback channel without enabling a supported albedo channel can
  // result in a successful API call with no visible change. Create AlbedoPBR
  // explicitly when no supported color channel exists, while preserving all
  // original opacity/mask data.
  const channelName = material.channels?.AlbedoPBR ? 'AlbedoPBR'
    : material.channels?.DiffusePBR ? 'DiffusePBR'
    : material.channels?.DiffuseColor ? 'DiffuseColor'
    : 'AlbedoPBR';
  const existing = material.channels[channelName] || {};
  const tint = rgb(color);
  const base = Array.isArray(existing.color) && existing.color.length >= 3 ? existing.color : [1, 1, 1];
  // Keep the source glass shading/texture visible; a full 1.0 blend flattens
  // the glazing into a solid painted surface and is the main cause of the
  // matte/plastic appearance reported in V16.11.
  const blend = Math.max(0, Math.min(0.96, options.blend ?? 0.38));
  const mixed = base.slice(0, 3).map((value: number, index: number) => Math.max(0, Math.min(1, value * (1 - blend) + tint[index] * blend)));
  material.channels[channelName] = { ...existing, enable: true, color: mixed };
  if (options.roughness !== undefined) material.channels.RoughnessPBR = { ...(material.channels.RoughnessPBR || {}), enable: true, factor: options.roughness };
  if (options.metalness !== undefined) material.channels.MetalnessPBR = { ...(material.channels.MetalnessPBR || {}), enable: true, factor: options.metalness };
  // Opacity is the actual material alpha (1 = opaque). V16.11 used
  // Math.max(oldOpacity, target), which kept common fully-opaque glass at 1
  // and prevented any see-through result. Set the calibrated alpha directly,
  // while retaining every other source channel/property and AlphaMask data.
  // Some models (for example the Skoda Octavia) store their glass as
  // `type: 'refraction'` with factor 0. Writing a factor into refraction mode
  // produces frosted, milky glass and hides the interior, so tinting always
  // switches the opacity channel to standard alpha blending.
  if (options.opacity !== undefined) {
    const opacityChannel = material.channels.Opacity || {};
    material.channels.Opacity = {
      ...opacityChannel,
      enable: true,
      type: 'alphaBlend',
      factor: Math.max(0.12, Math.min(0.99, options.opacity)),
    };
  }
  return material;
}
function tintMaterial(original: SketchfabMaterial, darkness: number, film: 'vlt' | 'xr88' | 'chameleon' = 'vlt', options: { applyOpacity?: boolean; blendOverride?: number; calibration?: 'audi-a4' | 'nissan-gtr' | 'mercedes-g63' | 'vw-golf-gti-mk2' | 'audi-rs6-avant' | 'vw-passat-pro-2025' } = {}) {
  // The user-facing percentage is the total darkness of glass + film.
  // Bare car glass is already 18%; the film adds the difference shown in the UI.
  const standardStops: Record<number, { color: string; opacity: number; blend: number }> = {
    12: { color: '#C2CBD3', opacity: 0.12, blend: 0.10 },
    30: { color: '#2A3138', opacity: 0.30, blend: 0.52 },
    50: { color: '#161B21', opacity: 0.50, blend: 0.66 },
    65: { color: '#0B0F14', opacity: 0.65, blend: 0.76 },
    85: { color: '#04060A', opacity: 0.85, blend: 0.86 },
    95: { color: '#000000', opacity: 0.95, blend: 0.92 },
  };
  // Audi A4 (B5): keep its calibrated tone, with darkness aligned to percentage.
  const audiStops: Record<number, { color: string; opacity: number; blend: number }> = {
    12: { color: '#2A3037', opacity: 0.24, blend: 0.78 },
    30: { color: '#171B20', opacity: 0.34, blend: 0.82 },
    50: { color: '#080B0F', opacity: 0.50, blend: 0.88 },
    65: { color: '#020305', opacity: 0.65, blend: 0.92 },
    85: { color: '#000000', opacity: 0.85, blend: 0.95 },
    95: { color: '#000000', opacity: 0.95, blend: 0.97 },
  };
  // Nissan GT-R: keep charcoal/glass character, with darkness aligned to percentage.
  const nissanStops: Record<number, { color: string; opacity: number; blend: number }> = {
    12: { color: '#77838E', opacity: 0.22, blend: 0.60 },
    30: { color: '#56616B', opacity: 0.30, blend: 0.70 },
    50: { color: '#252D35', opacity: 0.50, blend: 0.80 },
    65: { color: '#111820', opacity: 0.65, blend: 0.88 },
    85: { color: '#05080C', opacity: 0.85, blend: 0.94 },
    95: { color: '#000000', opacity: 0.95, blend: 0.97 },
  };
  // Calibrated vehicles: keep tone, but make each percentage visually accurate.
  const mercedesG63Stops: Record<number, { color: string; opacity: number; blend: number }> = {
    12: { color: '#C2CBD3', opacity: 0.12, blend: 0.10 },
    30: { color: '#8A959F', opacity: 0.30, blend: 0.24 },
    50: { color: '#59636D', opacity: 0.50, blend: 0.42 },
    65: { color: '#343E48', opacity: 0.65, blend: 0.56 },
    85: { color: '#0A0D11', opacity: 0.85, blend: 0.74 },
    95: { color: '#000000', opacity: 0.95, blend: 0.86 },
  };
  // Golf GTI / RS6 calibrated anchor: percentage-aligned darkness.
  const sixtyFiveAnchorStops: Record<number, { color: string; opacity: number; blend: number }> = {
    12: { color: '#C2CBD3', opacity: 0.12, blend: 0.10 },
    30: { color: '#8A959F', opacity: 0.30, blend: 0.24 },
    50: { color: '#59636D', opacity: 0.50, blend: 0.42 },
    65: { color: '#343E48', opacity: 0.65, blend: 0.56 },
    85: { color: '#0A0D11', opacity: 0.85, blend: 0.74 },
    95: { color: '#000000', opacity: 0.95, blend: 0.86 },
  };
  // Passat calibrated anchor: percentage-aligned darkness.
  const eightyFiveAnchorStops: Record<number, { color: string; opacity: number; blend: number }> = {
    12: { color: '#C2CBD3', opacity: 0.12, blend: 0.10 },
    30: { color: '#8A959F', opacity: 0.30, blend: 0.24 },
    50: { color: '#59636D', opacity: 0.50, blend: 0.42 },
    65: { color: '#343E48', opacity: 0.65, blend: 0.56 },
    85: { color: '#0A0D11', opacity: 0.85, blend: 0.74 },
    95: { color: '#000000', opacity: 0.95, blend: 0.86 },
  };
  // Nissan GT-R R35 experiment: use the proven Audi A4 visual calibration
  // as the reference instead of the previous Nissan-specific cloudy/glassy
  // values. The Nissan model keeps its own geometry and texture maps; only
  // the tint response and PBR surface tuning are matched to the Audi preset.
  const stops = options.calibration === 'mercedes-g63' || options.calibration === 'vw-golf-gti-mk2' || options.calibration === 'audi-rs6-avant'
    ? (options.calibration === 'mercedes-g63' ? mercedesG63Stops : sixtyFiveAnchorStops)
    : options.calibration === 'vw-passat-pro-2025' ? eightyFiveAnchorStops
    : options.calibration === 'nissan-gtr' ? nissanStops
    : options.calibration === 'audi-a4' ? audiStops : standardStops;
  const levels = Object.keys(stops).map(Number).sort((a, b) => a - b);
  const value = Math.max(12, Math.min(95, darkness));
  let lower = levels[0], upper = levels[levels.length - 1];
  for (let i = 0; i < levels.length - 1; i++) {
    if (value >= levels[i] && value <= levels[i + 1]) { lower = levels[i]; upper = levels[i + 1]; break; }
  }
  const ratio = lower === upper ? 0 : (value - lower) / (upper - lower);
  const mix = (a: number, b: number) => a + (b - a) * ratio;
  const hexToRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const a = hexToRgb(stops[lower].color), b = hexToRgb(stops[upper].color);
  const color = `#${a.map((v, i) => Math.round(mix(v, b[i])).toString(16).padStart(2, '0')).join('')}`;
  const opacity = mix(stops[lower].opacity, stops[upper].opacity);
  const audiBlendStops: Record<number, number> = { 12: 0.10, 30: 0.24, 50: 0.42, 65: 0.56, 85: 0.74, 95: 0.86 };
  const audiBlend = mix(audiBlendStops[lower], audiBlendStops[upper]);
  const calibratedBlend = mix(stops[lower].blend, stops[upper].blend);
  const tint = film === 'chameleon' ? '#7187b8' : film === 'xr88' ? '#c5d0da' : color;
  return setMaterialTint(original, tint, {
    blend: options.blendOverride ?? ((options.calibration === 'nissan-gtr' || options.calibration === 'mercedes-g63' || options.calibration === 'vw-golf-gti-mk2' || options.calibration === 'audi-rs6-avant' || options.calibration === 'vw-passat-pro-2025') ? calibratedBlend : options.calibration === 'audi-a4' ? audiBlend : film === 'chameleon' ? 0.42 : film === 'xr88' ? 0.32 : calibratedBlend),
    // Keep glazing glossy and non-metallic to avoid a pale, plastic haze.
    // Real tinted glass stays reflective, so every model gets a low roughness
    // and zero metalness unless it has a dedicated calibration preset.
    roughness: options.calibration === 'nissan-gtr' ? 0.05 : options.calibration === 'audi-a4' ? 0.08 : 0.04,
    metalness: 0,
    opacity: film === 'vlt' && options.applyOpacity !== false ? opacity : undefined,
  });
}

// Chameleon film for the front windshield. It keeps the glass transparent
// (the original opacity is preserved) and only adds a shifting colour sheen,
// so it can be previewed without making the windshield opaque.
function chameleonWindshieldMaterial(original: SketchfabMaterial) {
  return setMaterialTint(original, '#6c7fe6', { blend: 0.6, roughness: 0.03, metalness: 0.32 });
}

const NON_GLASS_MATERIAL_NAME = /(sill|threshold|rocker|step|door.?step|door.?sill|trim|moulding|molding|seal|rubber|weatherstrip|frame|pillar|body|paint|bumper|fender|hood|bonnet|chassis|underbody|interior)/i;

// Confirmed from the user's live Sketchfab diagnostics for Lionsharp Studios'
// Porsche 911 (930) Turbo: stateSetID 7 is the dedicated material named `glass`.
// The same material is exposed by Sketchfab for the model's glazing, so it is
// deliberately used only for glass tinting and never as a body/wrap target.
const MODEL_GLASS_MATERIAL_IDS: Record<string, { all?: number[]; frontSide?: number[]; rear?: number[] }> = {
  // Mustang glazing was previously confirmed working; ID 7 is used as rear/side glazing only.
  'ford-mustang': { rear: [7] },
};

function isGlassLikeName(name = '') { return /glass|window|windshield|windscreen|glazing|fenster|vitre|parabrisas|стакл|стакло/i.test(name); }
function isSafeBodyCandidate(material: SketchfabMaterial) {
  const name = material.name || '';
  return !isGlassLikeName(name) && !/(sill|threshold|rocker|step|door.?step|door.?sill|trim|moulding|molding|seal|rubber|weatherstrip|frame|pillar|wheel|tire|tyre|rim|mirror|head.?light|tail.?light|lamp|lens|interior|seat|dashboard|steering|grille|exhaust|underbody|chassis.?under)/i.test(name) && /car.?paint|body.?paint|paint|bodywork|body|exterior|shell|main.?color|kuzov|karoser|lak|fender|bonnet|hood|bumper|vehicle.?paint|outer.?body|mesh.?body|painted/i.test(name);
}

function isSafeGlassCandidate(material: SketchfabMaterial) {
  const name = material.name || '';
  return !NON_GLASS_MATERIAL_NAME.test(name) && !/mirror.?glass|head.?light|tail.?light|lamp.?lens/i.test(name);
}
function isFrontWindshieldCandidate(material: SketchfabMaterial) { return /windshield|windscreen|front.?glass|glass.?front|ws.?glass|parabrisas/i.test(material.name || '') && !/rear|back/i.test(material.name || ''); }

// Mirror housings (retrovizori) are often their own painted part on a model.
// Mirror glass/lenses are excluded so tinting color never bleeds into the glass.
function isMirrorCandidate(material: SketchfabMaterial) {
  const name = material.name || '';
  if (!/(^|[^a-z])(mirror|retrovizor|retrovisor|spiegel|espejo|specchietto)([^a-z]|$)/i.test(name) && !/wing.?mirror|side.?mirror|rear.?view.?mirror/i.test(name)) return false;
  if (/mirror.?glass|glass|reflect|lens|indicator|signal|light|window|screen/i.test(name)) return false;
  return true;
}

// The roof skin can be a separate painted panel. Sunroof/moonroof glass,
// interior headliner, rails and racks are excluded so only the painted roof
// panel is recolored.
function isRoofCandidate(material: SketchfabMaterial) {
  const name = material.name || '';
  if (!/(^|[^a-z])(roof|dach|krov|techo|tetto|toit)([^a-z]|$)/i.test(name) && !/top.?panel|roof.?panel|roof.?skin|targa/i.test(name)) return false;
  if (/sun.?roof|moon.?roof|panoram|glass|window|screen|interior|ceiling|headliner|liner|rack|rail|antenna|light|mirror/i.test(name)) return false;
  return true;
}

// Chrome trim, window surrounds, grille trims and badges. Used for a
// "chrome delete" (usually satin/gloss black) without touching glass or lights.
// The exclusion for "window.?trim" has been removed so that exterior window
// trim mouldings can be recolored for chrome delete, while the later check
// still prevents the actual glass materials from being affected.
function isChromeCandidate(material: SketchfabMaterial) {
  const name = material.name || '';
  if (!/(^|[^a-z])(chrome|chrom|chromium|trim|moulding|molding|badge|emblem|grille|grill|surround|adorno|zierleiste|black.?optic)([^a-z]|$)/i.test(name)
    && !/details[._-]?ext|belt.?moulding|belt.?molding/i.test(name)) return false;
  if (/glass|lens|tire|tyre|rubber|wheel|rim|interior|seat|dashboard|steering|mirror.?glass|light|headlight|taillight/i.test(name)) return false;
  return true;
}

// Roof spoiler / small lip spoiler. Applied after the roof so a dedicated
// spoiler material can keep its own color on the roof.
function isSpoilerCandidate(material: SketchfabMaterial) {
  const name = material.name || '';
  if (!/(^|[^a-z])(spoiler|spojler|lip|wing|flap|ducktail|schwert|aleron|alettone)([^a-z]|$)/i.test(name)
    && !/roof.?wing|rear.?wing|tailgate.?spoiler|carbon.?lip/i.test(name)) return false;
  if (/glass|light|brake|reverse|third.?stop|window|mirror|wheel|tire|tyre|door|bumper/i.test(name)) return false;
  return true;
}

// Wheels / rims / alloys. Tires and brake discs are excluded so only the rim
// face is recolored.
function isWheelCandidate(material: SketchfabMaterial) {
  const name = material.name || '';
  if (!/(^|[^a-z])(wheel|rim|rims|felgi|felge|alloy|llanta|jante|cerchio|hub|spokes)([^a-z]|$)/i.test(name)) return false;
  if (/tire|tyre|rubber|glass|light|lamp|brake.?disc|disc|rotor|caliper/i.test(name)) return false;
  return true;
}

function classifyMaterials(materials: SketchfabMaterial[], _mode: ServiceMode) {
  // Classify glass and body independently of the selected configurator tab.
  // This lets the active window tint remain applied while the user previews Wrap.
  const find = (pattern: RegExp) => materials.filter((m) => pattern.test(m.name || '') && isSafeGlassCandidate(m));
  const windshield = find(/windshield|windscreen|parabrisas|wind.?screen|front.?glass|glass.?front|ws.?glass/i).filter((m) => !/rear|back|door|bumper|fender/i.test(m.name || ''));
  const rearWindshield = find(/rear.?windshield|rear.?windscreen|back.?glass|rear.?glass|rear.?window.?glass|luneta|glass.?rear|back.?window/i).filter((m) => !/door|side|quarter/i.test(m.name || ''));
  const frontSide = find(/front.?side.?window|side.?front.?window|front.?door.?glass|driver.?window|passenger.?window|door.?glass.?front|front.?quarter.?glass|glass.?front.?door|window.?fl|window.?fr|front.?window|window.?front/i);
  const rearSide = find(/rear.?side.?window|side.?rear.?window|quarter.?glass|back.?side.?window|rear.?door.?glass|rear.?quarter|glass.?rear.?door|window.?rl|window.?rr|vent.?glass|rear.?window|window.?rear/i).filter((m) => !rearWindshield.some((w) => w.stateSetID === m.stateSetID));
  const genericGlazing = find(/glass|window|glazing|fenster|vitre|стакл|стакло/i).filter((m) => !windshield.some((w) => w.stateSetID === m.stateSetID) && !frontSide.some((w) => w.stateSetID === m.stateSetID) && !rearSide.some((w) => w.stateSetID === m.stateSetID) && !rearWindshield.some((w) => w.stateSetID === m.stateSetID));
  const glass = [...windshield, ...frontSide, ...rearSide, ...rearWindshield, ...genericGlazing]
    .filter((item, index, all) => all.findIndex((other) => other.stateSetID === item.stateSetID) === index);
  const bodyPattern = /car.?paint|body.?paint|paint|bodywork|body|exterior|shell|main.?color|kuzov|karoser|lak|fender|bonnet|hood|bumper|chassis.?paint|vehicle.?paint|outer.?body|mesh.?body|painted/i;
  const body = materials.filter((material) => bodyPattern.test(material.name || '') && isSafeBodyCandidate(material));
  const mirror = materials.filter((material) => isMirrorCandidate(material));
  const roof = materials.filter((material) => isRoofCandidate(material));
  const chrome = materials.filter((material) => isChromeCandidate(material));
  const spoiler = materials.filter((material) => isSpoilerCandidate(material));
  const wheel = materials.filter((material) => isWheelCandidate(material));
  return { glass, windshield, frontSide, rearSide, rearWindshield, body, mirror, roof, chrome, spoiler, wheel, headlights: [] };
}

interface BookingPayload { vehicleModel: string; serviceType: string; preference: string; note: string }
interface Props { content: SiteContent; onBook: (payload: BookingPayload) => void }

export default function CarStudio({ content, onBook }: Props) {
  const [service, setService] = useState<ServiceMode>('windows');
  const [selectedModelId, setSelectedModelId] = useState('audi-rs6-avant');
  const selectedModel = CAR_MODELS.find((car) => car.id === selectedModelId) || CAR_MODELS[0];
  const [viewerStatus, setViewerStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [reloadKey, setReloadKey] = useState(0);
  const [viewerError, setViewerError] = useState('');
  const [screenshotStatus, setScreenshotStatus] = useState('');
  const [screenshotBusy, setScreenshotBusy] = useState(false);
  const [materials, setMaterials] = useState<SketchfabMaterial[]>([]);
  const [manualBodyByModel, setManualBodyByModel] = useState<Record<string, number[]>>({});
  const [manualGlassByModel, setManualGlassByModel] = useState<Record<string, Record<string, number[]>>>({});
  const [manualMappingsLoaded, setManualMappingsLoaded] = useState(false);
  const manualBodyIds = manualBodyByModel[selectedModelId] || [];
  const manualGlassIds = manualGlassByModel[selectedModelId]?.combined || [];
  const [materialRoles, setMaterialRoles] = useState<ReturnType<typeof classifyMaterials>>({ glass: [], windshield: [], frontSide: [], rearSide: [], rearWindshield: [], body: [], mirror: [], roof: [], chrome: [], spoiler: [], wheel: [], headlights: [] });
  const [glassVlt, setGlassVlt] = useState<number>(() => {
    try {
      const saved = Number(window.localStorage.getItem('tintology-glass-vlt'));
      if (VLT_OPTIONS.includes(saved)) return saved;
    } catch {}
    return 50;
  });
  // The selected percentage applies to every car model.
  const effectiveGlassVlt = glassVlt;
  useEffect(() => { try { window.localStorage.setItem('tintology-glass-vlt', String(glassVlt)); } catch {} }, [glassVlt]);
  const [wrapBrand, setWrapBrand] = useState('3M');
  const [selectedWrapId, setSelectedWrapId] = useState('3m-gloss-black');
  const selectedWrap = WRAP_PRODUCTS.find((p) => p.id === selectedWrapId) || WRAP_PRODUCTS[0];
  const rawWrapColor = selectedWrap?.swatch && /^#[0-9a-fA-F]{6}$/.test(selectedWrap.swatch) ? selectedWrap.swatch : '#202329';
  // Normalize near-black wrap swatches to true black so the render does not
  // become charcoal after the original material color is blended in.
  const isBlackWrap = /black/i.test(`${selectedWrap?.name || ''} ${selectedWrap?.color || ''} ${selectedWrap?.id || ''}`) && !/carbon/i.test(`${selectedWrap?.name || ''} ${selectedWrap?.color || ''} ${selectedWrap?.id || ''}`);
  const wrapColor = isBlackWrap ? '#000000' : rawWrapColor;
  const wrapBrands = WRAP_BRAND_ORDER.filter((brand) => WRAP_PRODUCTS.some((p) => p.brand === brand));
  const brandWraps = WRAP_PRODUCTS.filter((p) => p.brand === wrapBrand);
  const applyWrapVariant = (id: string) => { const product = WRAP_PRODUCTS.find((p) => p.id === id); setSelectedWrapId(id); const f = (product?.finish || '').toLowerCase(); setWrapFinish(f.includes('satin') ? 'satin' : f.includes('matte') ? 'matte' : f.includes('metallic') ? 'metallic' : f.includes('texture') || f.includes('carbon') ? 'texture' : f.includes('flip') || f.includes('chameleon') ? 'colorflip' : 'gloss'); };
  const [wrapFinish, setWrapFinish] = useState('gloss');
  // Empty string means "same as body" — the body wrap color is reused.
  const [mirrorColor, setMirrorColor] = useState<string>(() => readPartColor('tintology-mirror-color'));
  const [roofColor, setRoofColor] = useState<string>(() => readPartColor('tintology-roof-color'));
  useEffect(() => { try { window.localStorage.setItem('tintology-mirror-color', mirrorColor); } catch {} }, [mirrorColor]);
  useEffect(() => { try { window.localStorage.setItem('tintology-roof-color', roofColor); } catch {} }, [roofColor]);
  // Chrome: empty = original chrome; '#000000' = chrome delete.
  // Use readPartColor so stored full-palette colours are mapped to the short palette.
  const [chromeColor, setChromeColor] = useState<string>(() => readPartColor('tintology-chrome-color'));
  // Roof spoiler: empty = same as body.
  const [spoilerColor, setSpoilerColor] = useState<string>(() => readPartColor('tintology-spoiler-color'));
  // Wheels/rims: empty = original finish.
  const [wheelColor, setWheelColor] = useState<string>(() => readPartColor('tintology-wheel-color'));
  useEffect(() => { try { window.localStorage.setItem('tintology-chrome-color', chromeColor); } catch {} }, [chromeColor]);
  useEffect(() => { try { window.localStorage.setItem('tintology-spoiler-color', spoilerColor); } catch {} }, [spoilerColor]);
  useEffect(() => { try { window.localStorage.setItem('tintology-wheel-color', wheelColor); } catch {} }, [wheelColor]);
  const [windshieldChameleon, setWindshieldChameleon] = useState<boolean>(() => {
    try { return window.localStorage.getItem('tintology-windshield-chameleon') === '1'; } catch { return false; }
  });
  useEffect(() => { try { window.localStorage.setItem('tintology-windshield-chameleon', windshieldChameleon ? '1' : '0'); } catch {} }, [windshieldChameleon]);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const studioLayoutRef = useRef<HTMLDivElement | null>(null);
  const [isStudioFullscreen, setIsStudioFullscreen] = useState(false);
  useEffect(() => {
    const syncFullscreen = () => setIsStudioFullscreen(document.fullscreenElement === studioLayoutRef.current);
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, []);
  const toggleStudioFullscreen = async () => {
    try {
      if (document.fullscreenElement === studioLayoutRef.current) await document.exitFullscreen();
      else await studioLayoutRef.current?.requestFullscreen();
    } catch (error) { console.error('Tintology simulator fullscreen failed', error); }
  };
  const apiRef = useRef<SketchfabApi | null>(null);
  const originalMaterialsRef = useRef<SketchfabMaterial[]>([]);
  const materialUpdateRunRef = useRef(0);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('tintology-v16-material-mappings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          setManualBodyByModel(parsed.body && typeof parsed.body === 'object' ? parsed.body : {});
          setManualGlassByModel(parsed.glass && typeof parsed.glass === 'object' ? parsed.glass : {});
        }
      }
    } catch { /* Ignore invalid or unavailable local storage; automatic mapping remains usable. */ }
    setManualMappingsLoaded(true);
  }, []);

  useEffect(() => {
    if (!manualMappingsLoaded) return;
    try { window.localStorage.setItem('tintology-v16-material-mappings', JSON.stringify({ body: manualBodyByModel, glass: manualGlassByModel })); }
    catch { /* Storage can be disabled; mappings still work for this session. */ }
  }, [manualMappingsLoaded, manualBodyByModel, manualGlassByModel]);

  const categoryLabel = selectedModel.category === 'coupe' ? 'Купе' : selectedModel.category === 'suv' ? 'Џип / Караван' : selectedModel.category === 'hatchback' ? 'Лимузина / Хечбек' : 'Лимузина';

  useEffect(() => {
    let cancelled = false;
    setViewerStatus('loading'); setViewerError(''); setMaterials([]); setMaterialRoles({ glass: [], windshield: [], frontSide: [], rearSide: [], rearWindshield: [], body: [], mirror: [], roof: [], chrome: [], spoiler: [], wheel: [], headlights: [] });
    apiRef.current = null; originalMaterialsRef.current = [];
    loadSketchfabScript().then(() => {
      const iframe = iframeRef.current;
      if (cancelled || !iframe) return;
      const SketchfabConstructor = window.Sketchfab;
      if (!SketchfabConstructor) { setViewerStatus('error'); setViewerError('Sketchfab API не е достапен.'); return; }
      const client = new SketchfabConstructor(iframe);
      client.init(selectedModel.uid, {
        autostart: 1, autospin: 0, camera: 0, ui_controls: 1, ui_infos: 0, ui_watermark: 1,
        success: (api: SketchfabApi) => {
          if (cancelled) return;
          api.start();
          api.addEventListener('viewerready', () => {
            if (cancelled) return;
            apiRef.current = api;
            api.getMaterialList((error, list) => {
              if (cancelled) return;
              if (error || !Array.isArray(list)) { setViewerStatus('error'); setViewerError('Не можевме да ги прочитаме материјалите на овој модел.'); return; }
              originalMaterialsRef.current = list.map((item) => JSON.parse(JSON.stringify(item)));
              setMaterials(list);
              setViewerStatus('ready');
            });
          });
        },
        error: () => { if (!cancelled) { setViewerStatus('error'); setViewerError('3D моделот не можеше да се отвори. Обиди се повторно или избери друг автомобил.'); } },
      });
    }).catch((error: Error) => { if (!cancelled) { setViewerStatus('error'); setViewerError(error.message); } });
    return () => { cancelled = true; apiRef.current?.stop?.(); apiRef.current = null; };
  }, [selectedModel.uid, reloadKey]);

  useEffect(() => { setMaterialRoles(classifyMaterials(materials, service)); }, [materials, service]);

  const uniqueById = (items: SketchfabMaterial[]) => items.filter((item, index) => items.findIndex((other) => other.stateSetID === item.stateSetID) === index);
  const getGlassTargets = useCallback(() => {
    // Prefer explicitly named side/rear glazing. If a model exposes only a
    // generic `glass` / `windows` material, retain the previous V16 fallback:
    // use it only when no specifically named side/rear targets exist, and
    // always reject materials explicitly identified as the front windshield.
    const namedSideAndRear = [...materialRoles.frontSide, ...materialRoles.rearSide, ...materialRoles.rearWindshield]
      .filter((material) => !isFrontWindshieldCandidate(material));
    const genericFallback = namedSideAndRear.length === 0
      ? materialRoles.glass.filter((material) => isGlassLikeName(material.name || '') && isSafeGlassCandidate(material) && !isFrontWindshieldCandidate(material))
      : [];
    const savedIds = manualGlassByModel[selectedModelId]?.combined || [];
    const manual = materials.filter((material) => savedIds.includes(material.stateSetID) && isSafeGlassCandidate(material) && !isFrontWindshieldCandidate(material));
    return uniqueById([...namedSideAndRear, ...genericFallback, ...manual]);
  }, [materialRoles, materials, manualGlassByModel, selectedModelId]);
  const getDedicatedWindshieldTargets = useCallback(() => {
    // Only the front windshield. Side/rear glazing and anything not clearly
    // the windshield are excluded so chameleon never affects tinted windows.
    const named = materialRoles.windshield.filter((material) => isFrontWindshieldCandidate(material) && isSafeGlassCandidate(material));
    return uniqueById(named);
  }, [materialRoles.windshield]);
  const getWindshieldTargets = useCallback(() => {
    // Many Sketchfab models expose one shared glazing material for every
    // window. Then the windshield cannot be isolated by material, so the
    // chameleon preview falls back to the same glass targets as the tint.
    // The UI states this clearly instead of showing a dead toggle.
    const dedicated = getDedicatedWindshieldTargets();
    return dedicated.length > 0 ? dedicated : getGlassTargets();
  }, [getDedicatedWindshieldTargets, getGlassTargets]);
  const getBodyTargets = useCallback(() => {
    const confirmedGlassIds = new Set((MODEL_GLASS_MATERIAL_IDS[selectedModelId]?.all || []));
    return uniqueById([...materialRoles.body.filter(isSafeBodyCandidate), ...materials.filter((material) => manualBodyIds.includes(material.stateSetID) && !confirmedGlassIds.has(material.stateSetID) && isSafeBodyCandidate(material))]);
  }, [materialRoles.body, materials, manualBodyIds, selectedModelId]);

  // A mirror/roof part is only recolorable when the model exposes it as its
  // own material. Materials shared with the painted body are skipped so the
  // whole car is never repainted by a roof/mirror selection.
  const bodyTargetIds = useCallback(() => new Set(getBodyTargets().map((material) => material.stateSetID)), [getBodyTargets]);
  const getMirrorTargets = useCallback(() => {
    const bodyIds = bodyTargetIds();
    return uniqueById(materialRoles.mirror).filter((material) => !bodyIds.has(material.stateSetID));
  }, [materialRoles.mirror, bodyTargetIds]);
  const getRoofTargets = useCallback(() => {
    const bodyIds = bodyTargetIds();
    return uniqueById(materialRoles.roof).filter((material) => !bodyIds.has(material.stateSetID));
  }, [materialRoles.roof, bodyTargetIds]);
  // Chrome, spoiler and wheels are also only recolorable when they are their
  // own material. Shared parts are skipped so the painted body is not affected.
  const getChromeTargets = useCallback(() => {
    const bodyIds = bodyTargetIds();
    return uniqueById(materialRoles.chrome).filter((material) => !bodyIds.has(material.stateSetID));
  }, [materialRoles.chrome, bodyTargetIds]);
  const getSpoilerTargets = useCallback(() => {
    const bodyIds = bodyTargetIds();
    return uniqueById(materialRoles.spoiler).filter((material) => !bodyIds.has(material.stateSetID));
  }, [materialRoles.spoiler, bodyTargetIds]);
  const getWheelTargets = useCallback(() => {
    const bodyIds = bodyTargetIds();
    return uniqueById(materialRoles.wheel).filter((material) => !bodyIds.has(material.stateSetID));
  }, [materialRoles.wheel, bodyTargetIds]);

  useEffect(() => {
    const api = apiRef.current;
    if (!api || viewerStatus !== 'ready') return;
    const runId = ++materialUpdateRunRef.current;
    let cancelled = false;
    const applyMaterial = (material: SketchfabMaterial) => new Promise<void>((resolve) => {
      api.setMaterial(JSON.parse(JSON.stringify(material)), (error) => {
        if (error) console.error('Tintology: material update failed', error);
        resolve();
      });
    });
    const applyBothServices = async () => {
      // Serialize the complete material pass. Sketchfab may process setMaterial
      // asynchronously; issuing restore and tint/wrap calls together can cause
      // the original material to overwrite a newer user selection.
      for (const original of originalMaterialsRef.current) {
        if (cancelled || runId !== materialUpdateRunRef.current) return;
        await applyMaterial(original);
      }
      const glassTargets = getGlassTargets();
      for (const original of glassTargets) {
        if (cancelled || runId !== materialUpdateRunRef.current) return;
        const updated = tintMaterial(original, effectiveGlassVlt, 'vlt', {
          calibration: selectedModelId === 'audi-a4' ? 'audi-a4' : selectedModelId === 'nissan-gtr' ? 'nissan-gtr' : selectedModelId === 'mercedes-g63-2025' ? 'mercedes-g63' : selectedModelId === 'vw-golf-gti-mk2' ? 'vw-golf-gti-mk2' : selectedModelId === 'audi-rs6-avant' ? 'audi-rs6-avant' : selectedModelId === 'vw-passat-pro-2025' ? 'vw-passat-pro-2025' : undefined,
        });
        await applyMaterial(updated);
      }
      // Optional chameleon film on the front windshield only. Standard window
      // tint above still never touches the windshield.
      if (windshieldChameleon) {
        for (const original of getWindshieldTargets()) {
          if (cancelled || runId !== materialUpdateRunRef.current) return;
          await applyMaterial(chameleonWindshieldMaterial(original));
        }
      }
      const finish = WRAP_FINISHES.find((item) => item.id === wrapFinish) || WRAP_FINISHES[0];
      for (const original of getBodyTargets()) {
        if (cancelled || runId !== materialUpdateRunRef.current) return;
        await applyMaterial(paintSurfaceMaterial(original, wrapColor, finish));
      }
      // Chrome delete / trim recolor. Applied before the mirror and roof so a
      // dedicated mirror or roof selection can still override shared chrome.
      if (chromeColor) {
        for (const original of getChromeTargets()) {
          if (cancelled || runId !== materialUpdateRunRef.current) return;
          await applyMaterial(paintSurfaceMaterial(original, chromeColor, finish));
        }
      }
      // Mirror housings and the roof can be painted independently so they can
      // contrast with the body. An empty selection reuses the body color.
      const mirrorPaint = mirrorColor || wrapColor;
      for (const original of getMirrorTargets()) {
        if (cancelled || runId !== materialUpdateRunRef.current) return;
        await applyMaterial(paintSurfaceMaterial(original, mirrorPaint, finish));
      }
      const roofPaint = roofColor || wrapColor;
      for (const original of getRoofTargets()) {
        if (cancelled || runId !== materialUpdateRunRef.current) return;
        await applyMaterial(paintSurfaceMaterial(original, roofPaint, finish));
      }
      // Small roof spoiler keeps its own color on top of the roof.
      const spoilerPaint = spoilerColor || wrapColor;
      for (const original of getSpoilerTargets()) {
        if (cancelled || runId !== materialUpdateRunRef.current) return;
        await applyMaterial(paintSurfaceMaterial(original, spoilerPaint, finish));
      }
      // Wheels / rims stay original unless the user explicitly picks a color.
      if (wheelColor) {
        for (const original of getWheelTargets()) {
          if (cancelled || runId !== materialUpdateRunRef.current) return;
          await applyMaterial(paintSurfaceMaterial(original, wheelColor, finish));
        }
      }
    };
    void applyBothServices();
    return () => { cancelled = true; };
  }, [viewerStatus, effectiveGlassVlt, wrapColor, wrapFinish, mirrorColor, roofColor, chromeColor, spoilerColor, wheelColor, windshieldChameleon, selectedModelId, getGlassTargets, getWindshieldTargets, getBodyTargets, getMirrorTargets, getRoofTargets, getChromeTargets, getSpoilerTargets, getWheelTargets]);

  const saveVehicleScreenshot = useCallback(() => {
    const api = apiRef.current;
    if (!api || viewerStatus !== 'ready') { setScreenshotStatus('Почекај 3D автомобилот целосно да се вчита.'); return; }
    if (typeof api.getScreenShot !== 'function') { setScreenshotStatus('Оваа верзија на Sketchfab не поддржува Screenshot преку API.'); return; }
    setScreenshotBusy(true); setScreenshotStatus('Се подготвува сликата...');
    api.getScreenShot(1920, 1080, (error, data) => {
      setScreenshotBusy(false);
      if (error || !data) { setScreenshotStatus('Не успеавме да ја зачуваме сликата. Обиди се повторно.'); return; }
      try {
        const link = document.createElement('a');
        link.href = data.startsWith('data:') ? data : `data:image/png;base64,${data}`;
        link.download = `Tintology-${selectedModel.brand}-${selectedModel.model.replace(/[^a-z0-9]+/gi, '-')}.png`;
        document.body.appendChild(link); link.click(); link.remove();
        setScreenshotStatus('Screenshot е зачуван.');
      } catch { setScreenshotStatus('Прелистувачот не дозволи зачувување на Screenshot.'); }
    });
  }, [viewerStatus, selectedModel.brand, selectedModel.model]);

  const currentTargets = service === 'windows' ? getGlassTargets() : getBodyTargets();
  // Diagnostic panels show only the materials currently classified for that role.
  // For the confirmed Porsche 930 map this means glass ID 7 only.
  const glassMaterialOptions = service === 'windows' ? uniqueById([
    ...getGlassTargets(),
    // Include named but unclassified candidates in the manual mapping list.
    // They are never auto-applied: the user must explicitly confirm the zone.
    ...materials.filter((m) => isGlassLikeName(m.name || '') && isSafeGlassCandidate(m)),
    ...Object.values(manualGlassByModel[selectedModelId] || {}).flat().flatMap((id) => materials.filter((m) => m.stateSetID === id && isSafeGlassCandidate(m))),
  ]) : [];
  const bodyMaterialOptions = service === 'wrap' ? getBodyTargets() : [];
  const mirrorTargetCount = getMirrorTargets().length;
  const roofTargetCount = getRoofTargets().length;
  const chromeTargetCount = getChromeTargets().length;
  const spoilerTargetCount = getSpoilerTargets().length;
  const wheelTargetCount = getWheelTargets().length;
  const windshieldTargetCount = getWindshieldTargets().length;
  const windshieldDedicatedCount = getDedicatedWindshieldTargets().length;
  const modelName = `${selectedModel.brand} ${selectedModel.model}`;

  const book = () => {
    const tintPreference = `Затемнување стакла: ${effectiveGlassVlt}%. Предното ветробранско стакло не се затемнува.${windshieldChameleon ? ' Предна шофершајбна: Chameleon фолија.' : ''}`;
    const mirrorLabel = mirrorColor ? colorLabel(mirrorColor) : 'како каросеријата';
    const roofLabel = roofColor ? colorLabel(roofColor) : 'како каросеријата';
    const chromeLabel = chromeColor ? (chromeColor === '#000000' ? 'Chrome delete (црно)' : colorLabel(chromeColor)) : 'оригинално';
    const spoilerLabel = spoilerColor ? colorLabel(spoilerColor) : 'како каросеријата';
    const wheelLabel = wheelColor ? colorLabel(wheelColor) : 'оригинално';
    const wrapPreference = `${selectedWrap?.brand || ''} · ${selectedWrap?.name || wrapColor} · ${(WRAP_FINISHES.find((f) => f.id === wrapFinish) || WRAP_FINISHES[0]).label} · Ретровизори: ${mirrorLabel} · Кров: ${roofLabel} · Хром: ${chromeLabel} · Спојлер: ${spoilerLabel} · Фелги: ${wheelLabel}`;
    const serviceType = 'Затемнување стакла и Wrap, 3D конфигурација';
    const preference = `${tintPreference} | Wrap: ${wrapPreference}`;
    const note = `Избор од заедничкиот 3D Studio: ${tintPreference} Wrap: ${wrapPreference}. Опфат: каросерија, ретровизори, кров, хром, спојлер и фелги. Тип: ${categoryLabel}. Финалната понуда се потврдува по преглед.`;
    onBook({ vehicleModel: modelName, serviceType, preference, note });
  };

  const selectClass = 'h-11 w-full rounded-[10px] border border-line bg-ink-950 px-3 text-sm text-fg transition-colors duration-150 hover:border-line-strong focus:border-accent focus:outline-none';
  const fieldLabel = 'mb-2 block text-[13px] text-fg-2';
  const smallButton = 'inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-line bg-ink-800 px-3 text-sm text-fg transition-colors duration-150 ease-out-soft hover:bg-ink-750 hover:border-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer';
  const stepTitle = (index: number, title: string) => (
    <div className="mb-3 flex items-baseline gap-3">
      <span className="font-mono text-xs text-fg-3">{index}</span>
      <h3 className="text-sm font-medium text-fg">{title}</h3>
    </div>
  );
  const finishLabel = (WRAP_FINISHES.find((f) => f.id === wrapFinish) || WRAP_FINISHES[0]).label;
  // Trim part pickers (from main's simulator work), rendered in the redesigned style.
  const partPickers = [
    { id: 'mirror', label: 'Ретровизори', value: mirrorColor, onChange: setMirrorColor, count: mirrorTargetCount, emptyLabel: 'Иста како каросеријата', extraOptions: [] as { label: string; color: string }[], fallbackSwatch: wrapColor, mergedNote: 'Моделот ги спојува ретровизорите со каросеријата, нема одделна боја' },
    { id: 'roof', label: 'Кров', value: roofColor, onChange: setRoofColor, count: roofTargetCount, emptyLabel: 'Иста како каросеријата', extraOptions: [], fallbackSwatch: wrapColor, mergedNote: 'Моделот го спојува кровот со каросеријата, нема одделна боја' },
    { id: 'chrome', label: 'Хром (chrome delete)', value: chromeColor, onChange: setChromeColor, count: chromeTargetCount, emptyLabel: 'Оригинално (хром)', extraOptions: [{ label: 'Chrome delete, црно', color: '#000000' }], fallbackSwatch: '#8b929a', mergedNote: 'Моделот го спојува хромот со каросеријата, нема одделна боја' },
    { id: 'spoiler', label: 'Мал спојлер на кров', value: spoilerColor, onChange: setSpoilerColor, count: spoilerTargetCount, emptyLabel: 'Иста како каросеријата', extraOptions: [], fallbackSwatch: wrapColor, mergedNote: 'Моделот го спојува спојлерот со каросеријата, нема одделна боја' },
    { id: 'wheel', label: 'Фелги', value: wheelColor, onChange: setWheelColor, count: wheelTargetCount, emptyLabel: 'Оригинално', extraOptions: [], fallbackSwatch: '#8b929a', mergedNote: 'Моделот ги спојува фелгите со каросеријата, нема одделна боја' },
  ];

  return <section id="simulator" className="scroll-mt-24 border-t border-line py-20 lg:py-24">
    <div className="mx-auto max-w-7xl px-6 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <div className="font-mono text-xs text-fg-3">3D симулатор</div>
        <h2 className="mt-3 text-3xl font-medium leading-[1.15] tracking-[-0.01em] text-fg sm:text-4xl">Испробај затемнување и wrap на твојот автомобил</h2>
        <p className="mt-4 text-[15px] leading-relaxed text-fg-2">Избери автомобил, ротирај го во 3D и спореди нијанси и бои пред да закажеш. Стаклото без фолија е 18%, а избраниот процент е вкупното затемнување.</p>
      </div>

      <div ref={studioLayoutRef} className={`grid grid-cols-1 items-start gap-4 lg:grid-cols-12 ${isStudioFullscreen ? 'overflow-y-auto bg-ink-900 p-4 sm:p-6' : ''}`} style={isStudioFullscreen ? { width: '100vw', height: '100vh', gridTemplateColumns: 'minmax(0, 1.45fr) minmax(340px, .85fr)', alignItems: 'stretch' } : undefined}>
        <div className={`${isStudioFullscreen ? 'min-h-0 min-w-0 lg:col-span-1' : 'lg:col-span-7'} rounded-2xl border border-line bg-ink-850 p-4 sm:p-6`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[13px] text-fg-2">Избран автомобил</div>
              <div className="mt-1 text-lg font-medium text-fg">{modelName}</div>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <span className="hidden items-center gap-2 text-sm text-fg-3 sm:inline-flex"><RotateCcw className="h-4 w-4" />Влечи за 360° преглед</span>
              <button type="button" onClick={toggleStudioFullscreen} className={smallButton} aria-label={isStudioFullscreen ? 'Излези од цел екран' : 'Отвори во цел екран'}>
                {isStudioFullscreen ? <Minimize2 className="h-4 w-4 text-fg-3" /> : <Maximize2 className="h-4 w-4 text-fg-3" />}
                {isStudioFullscreen ? 'Излези' : 'Цел екран'}
              </button>
            </div>
          </div>

          <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-line bg-ink-950 sm:aspect-[16/10]" style={isStudioFullscreen ? { height: 'calc(100vh - 170px)', minHeight: '420px', aspectRatio: 'auto' } : undefined}>
            {viewerStatus === 'loading' && <div className="absolute inset-0 z-20 grid place-items-center bg-ink-950/90 p-6 text-center">
              <div>
                <div className="mx-auto mb-4 h-6 w-6 animate-spin rounded-full border-2 border-fg-3 border-t-transparent" />
                <div className="text-sm text-fg">Се вчитува 3D моделот</div>
                <div className="mt-1 text-xs text-fg-3">Првото вчитување може да потрае неколку секунди</div>
              </div>
            </div>}
            {viewerStatus === 'error' && <div className="absolute inset-0 z-20 grid place-items-center bg-ink-950 p-6 text-center">
              <div className="max-w-sm">
                <AlertCircle className="mx-auto mb-3 h-5 w-5 text-fg-3" />
                <div className="text-sm font-medium text-fg">3D прегледот не е достапен</div>
                <p className="mt-2 text-sm text-fg-2">{viewerError}</p>
                <button type="button" onClick={() => setReloadKey((value) => value + 1)} className="mt-4 inline-flex h-9 items-center rounded-lg bg-accent px-4 text-sm font-medium text-ink-900 transition-colors hover:bg-accent-hover cursor-pointer">Обиди се повторно</button>
              </div>
            </div>}
            <iframe key={`${selectedModel.uid}-${reloadKey}`} ref={iframeRef} title={`${modelName} 3D model`} className="absolute inset-0 h-full w-full border-0" allow="autoplay; xr-spatial-tracking" />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={saveVehicleScreenshot} disabled={viewerStatus !== 'ready' || screenshotBusy} className={smallButton}>
                <Download className="h-4 w-4 text-fg-3" />{screenshotBusy ? 'Се подготвува' : 'Зачувај слика'}
              </button>
              {screenshotStatus && <span className="text-xs text-fg-3" role="status">{screenshotStatus}</span>}
            </div>
            <a href={selectedModel.source} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-fg-3 transition-colors hover:text-fg">
              3D модел: {selectedModel.author} · {selectedModel.license}<ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div className={`${isStudioFullscreen ? 'min-h-0 min-w-0 lg:col-span-1' : 'lg:col-span-5'} flex flex-col rounded-2xl border border-line bg-ink-850 p-5 sm:p-6`} style={isStudioFullscreen ? { overflowY: 'auto', maxHeight: 'calc(100vh - 48px)' } : undefined}>
          {isStudioFullscreen && <div className="mb-6 grid grid-cols-2 gap-1 rounded-[10px] border border-line bg-ink-950 p-1">
            {([['windows', 'Затемнување', Film], ['wrap', 'Wrap', Palette]] as const).map(([mode, label, Icon]) => (
              <button key={mode} type="button" onClick={() => setService(mode)} aria-pressed={service === mode} className={`inline-flex h-9 items-center justify-center gap-2 rounded-md text-sm transition-colors duration-150 cursor-pointer ${service === mode ? 'bg-ink-750 text-fg shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]' : 'text-fg-2 hover:text-fg'}`}>
                <Icon className="h-4 w-4 text-fg-3" />{label}
              </button>
            ))}
          </div>}

          <div className="space-y-8">
            <div>
              {stepTitle(1, 'Автомобил')}
              <label htmlFor="studio-car" className="sr-only">Марка и модел</label>
              <select id="studio-car" value={selectedModelId} onChange={(e) => setSelectedModelId(e.target.value)} className={selectClass}>
                {CAR_MODELS.map((car) => <option key={car.id} value={car.id}>{car.brand} {car.model}</option>)}
              </select>
            </div>

            <div>
              {stepTitle(2, 'Затемнување на стаклата')}
              <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Затемнување на стаклата">
                {VLT_OPTIONS.map((value) => {
                  const active = glassVlt === value;
                  return <button key={value} type="button" role="radio" aria-checked={active} onClick={() => setGlassVlt(value)} className={`flex h-16 flex-col items-center justify-center rounded-[10px] border transition-colors duration-150 ease-out-soft cursor-pointer ${active ? 'border-accent bg-ink-750 text-fg' : 'border-line bg-ink-950 text-fg-2 hover:border-line-strong hover:text-fg'}`}>
                    <span className="font-mono text-base">{value}%</span>
                    <span className="mt-1 font-mono text-[11px] text-fg-3">VLT {100 - value}%</span>
                  </button>;
                })}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-fg-3">Горе е вкупното затемнување (стакло + фолија), долу светлината што поминува. Се применува на страничните и задните стакла, не на ветробранот.</p>
              <div className="mt-4 flex items-center justify-between gap-3 rounded-[10px] border border-line bg-ink-950 p-3">
                <div className="min-w-0">
                  <p className="text-sm text-fg">Ветробран, chameleon фолија</p>
                  <p className="mt-1 text-xs text-fg-3">{windshieldDedicatedCount > 0 ? `Пронајден ${windshieldDedicatedCount} дел за ветробранот` : windshieldTargetCount > 0 ? 'Моделот има заедничко стакло, ефектот се прикажува на сите стакла' : 'Овој модел нема стакло за приказ на ефектот'}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="h-8 w-8 rounded-md border border-line-strong shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]" style={{ background: '#6c7fe6' }} />
                  <button type="button" onClick={() => setWindshieldChameleon((v) => !v)} aria-pressed={windshieldChameleon} className={`inline-flex h-9 items-center rounded-lg border px-3 text-sm transition-colors duration-150 cursor-pointer ${windshieldChameleon ? 'border-accent bg-ink-750 text-fg' : 'border-line bg-ink-800 text-fg-2 hover:border-line-strong hover:text-fg'}`}>{windshieldChameleon ? 'Вклучено' : 'Исклучено'}</button>
                </div>
              </div>
            </div>

            <div>
              {stepTitle(3, 'Боја на фолијата')}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="studio-wrap-brand" className={fieldLabel}>Производител</label>
                  <select id="studio-wrap-brand" value={wrapBrand} onFocus={() => setService('wrap')} onChange={(e) => { setService('wrap'); const nextBrand = e.target.value; setWrapBrand(nextBrand); const first = WRAP_PRODUCTS.find((p) => p.brand === nextBrand); if (first) applyWrapVariant(first.id); }} className={selectClass}>
                    {wrapBrands.map((brand) => <option key={brand} value={brand}>{brand} ({WRAP_PRODUCTS.filter((p) => p.brand === brand).length})</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="studio-wrap-variant" className={fieldLabel}>Варијанта</label>
                  <select id="studio-wrap-variant" value={selectedWrapId} onFocus={() => setService('wrap')} onChange={(e) => { setService('wrap'); applyWrapVariant(e.target.value); }} className={selectClass}>
                    {brandWraps.map((p) => <option key={p.id} value={p.id}>{p.name}{p.code ? ` · ${p.code}` : ''} · {p.finish || 'Финиш'}</option>)}
                  </select>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-3 rounded-[10px] border border-line bg-ink-950 p-3">
                <span className="h-10 w-10 shrink-0 rounded-md border border-line-strong shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]" style={{ background: wrapColor }} />
                <div className="min-w-0">
                  <p className="truncate text-sm text-fg">{selectedWrap?.name}</p>
                  <p className="truncate text-xs text-fg-3">{selectedWrap?.brand} · {selectedWrap?.series} · {selectedWrap?.finish}</p>
                </div>
              </div>
            </div>

            <div>
              {stepTitle(4, 'Завршна обработка')}
              <label htmlFor="studio-finish" className="sr-only">Завршна обработка</label>
              <select id="studio-finish" value={wrapFinish} onFocus={() => setService('wrap')} onChange={(e) => { setService('wrap'); setWrapFinish(e.target.value); }} className={selectClass}>
                {WRAP_FINISHES.map((finish) => <option key={finish.id} value={finish.id}>{finish.label}</option>)}
              </select>
              <p className="mt-3 text-xs text-fg-3">Бојата на екранот е приближна</p>
            </div>

            <div>
              {stepTitle(5, 'Делови')}
              <div className="space-y-4">
                {partPickers.map((part) => (
                  <div key={part.id}>
                    <div className="mb-2 flex items-baseline justify-between gap-2">
                      <label htmlFor={`studio-part-${part.id}`} className="text-[13px] text-fg-2">{part.label}</label>
                      <span className="text-xs text-fg-3">{part.count > 0 ? `${part.count} дел(ови)` : 'Нема одделен дел'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="h-11 w-11 shrink-0 rounded-md border border-line-strong shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]" style={{ background: (part.count > 0 && part.value) || part.fallbackSwatch }} />
                      <select id={`studio-part-${part.id}`} value={part.count > 0 ? part.value : ''} disabled={part.count === 0} onChange={(e) => part.onChange(e.target.value)} onFocus={() => setService('wrap')} className={`${selectClass} disabled:cursor-not-allowed disabled:opacity-40`}>
                        <option value="">{part.emptyLabel}</option>
                        {part.extraOptions.map((o) => <option key={o.color} value={o.color}>{o.label}</option>)}
                        {BASIC_COLORS.map((c) => <option key={c.label} value={c.color}>{c.label}</option>)}
                        {part.value && !part.extraOptions.some((o) => o.color === part.value) && !BASIC_COLORS.some((c) => c.color === part.value) && <option value={part.value}>Зачувана боја</option>}
                      </select>
                    </div>
                    {part.count === 0 && <p className="mt-2 text-xs text-fg-3">{part.mergedNote}</p>}
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-fg-3">Опфат: каросерија, ретровизори, кров, хром, спојлер и фелги</p>
            </div>
          </div>

          <div className="mt-8 border-t border-line pt-6">
            <div className="mb-4 flex flex-wrap gap-x-2 gap-y-1 text-sm text-fg-2">
              <span>{modelName}</span><span className="text-fg-3">·</span>
              <span className="font-mono">{effectiveGlassVlt}%</span><span className="text-fg-3">·</span>
              <span>{selectedWrap?.brand} {selectedWrap?.name}</span>
            </div>
            <button type="button" onClick={book} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-accent px-5 text-sm font-medium text-ink-900 transition-[background-color,transform] duration-150 ease-out-soft hover:bg-accent-hover active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer">
              Закажи со оваа конфигурација
            </button>
            <p className="mt-3 text-xs text-fg-3">Финалната понуда се потврдува по преглед на возилото</p>
          </div>
        </div>
      </div>

      <p className="mt-6 text-xs text-fg-3">3D моделите се прикажуваат преку Sketchfab и бараат интернет-врска. Авторството и лиценцата се наведени за секој модел. Tintology не е поврзан со производителите на возилата.</p>
    </div>
  </section>;
}
