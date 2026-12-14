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
  { id: 'audi-a3-2021', brand: 'Audi', model: 'A3 (2021)', category: 'hatchback', uid: '2ac76a196dbc4cb791608f0bbb390745', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/audi-a3-2021-2ac76a196dbc4cb791608f0bbb390745' },
  { id: 'audi-a4', brand: 'Audi', model: 'A4 (B5)', category: 'sedan', uid: 'b5861ddefcb8478b858b3150aa44cd7f', author: 'MMC Works', license: 'CC BY', source: 'https://sketchfab.com/models/b5861ddefcb8478b858b3150aa44cd7f' },
  { id: 'audi-a4-sedan-2020', brand: 'Audi', model: 'A4 Sedan (2020)', category: 'sedan', uid: 'f3eaa959bbd1444f85b186832b852b53', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/audi-a4-sedan-2020-f3eaa959bbd1444f85b186832b852b53' },
  { id: 'audi-a6-s-line-2019', brand: 'Audi', model: 'A6 S-Line (2019)', category: 'sedan', uid: '4a818693da764664b1176e3bf580dca9', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/audi-a6-s-line-2019-4a818693da764664b1176e3bf580dca9' },
  { id: 'audi-tt-coupe-2019', brand: 'Audi', model: 'TT Coupe (2019)', category: 'coupe', uid: 'bcea83720ed74299b565b3ee1300c576', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/audi-tt-coupe-2019-bcea83720ed74299b565b3ee1300c576' },
  { id: 'porsche-911-930', brand: 'Porsche', model: '911 (930) Turbo', category: 'coupe', uid: '8568d9d14a994b9cae59499f0dbed21e', author: 'Lionsharp Studios', license: 'CC BY', source: 'https://sketchfab.com/3d-models/free-1975-porsche-911-930-turbo-8568d9d14a994b9cae59499f0dbed21e' },

  // Restored models previously approved by the user. Material calibration must be checked per model.
  { id: 'audi-rs6-avant', brand: 'Audi', model: 'RS6 Avant (2020)', category: 'sedan', uid: 'd39668258b854aafbb64fd6229e15c53', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/audi-rs6-avant-2020-d39668258b854aafbb64fd6229e15c53' },
  { id: 'mercedes-g63-2025', brand: 'Mercedes-Benz', model: 'G-Class AMG G 63 (2025)', category: 'suv', uid: 'f583b5bfc17346c08573dc4f1edebefe', author: 'Ddiaz Design', license: 'CC BY-NC (verify)', source: 'https://sketchfab.com/3d-models/2025-mercedes-benz-g-class-amg-g-63-f583b5bfc17346c08573dc4f1edebefe' },
  { id: 'vw-golf-gti-mk2', brand: 'Volkswagen', model: 'Golf GTI MK2 (1992)', category: 'hatchback', uid: '1fb8f26b105445fbaa98ca2577f7067e', author: 'Ddiaz Design', license: 'CC BY-NC-SA (verify)', source: 'https://sketchfab.com/3d-models/1992-volkswagen-golf-gti-mk2-1fb8f26b105445fbaa98ca2577f7067e' },
  { id: 'vw-golf-gte-5-door-2020', brand: 'Volkswagen', model: 'Golf GTE 5-Door (2020)', category: 'hatchback', uid: 'bc6ca83efebe4153b21eb9c8a86613a5', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/volkswagen-golf-gte-5-door-2020-bc6ca83efebe4153b21eb9c8a86613a5' },
  { id: 'vw-passat-pro-2025', brand: 'Volkswagen', model: 'Passat Pro 380TSI (2025)', category: 'sedan', uid: '92115be13e984f42926e67057e969fd7', author: 'Ddiaz Design', license: 'Verify original Sketchfab license', source: 'https://sketchfab.com/search?q=2025%20Volkswagen%20Passat%20Pro%20380TSI%202.0T&type=models' },
  { id: 'vw-passat-gte-2020', brand: 'Volkswagen', model: 'Passat GTE (2020)', category: 'sedan', uid: '245bc73c18fa452cabfa3f892df1d623', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/volkswagen-passat-gte-2020-245bc73c18fa452cabfa3f892df1d623' },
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
  { id: 'bmw-x6-m-2016', brand: 'BMW', model: 'X6 M (2016)', category: 'suv', uid: '9cba50132a864bd79bfab48bd631574d', author: 'ddiaz-design', license: 'CC BY-NC-SA', source: 'https://sketchfab.com/3d-models/2016-bmw-x6-m-9cba50132a864bd79bfab48bd631574d' },
  { id: 'bmw-m5-e60-2009', brand: 'BMW', model: 'M5 E60 (2009)', category: 'sedan', uid: 'cf06f6e9cdd74b1687e313c12ef8b529', author: 'outpiston', license: 'CC BY-NC-SA', source: 'https://sketchfab.com/3d-models/2009-bmw-m5-e60-cf06f6e9cdd74b1687e313c12ef8b529' },
  { id: 'bmw-m3-e46', brand: 'BMW', model: 'M3 E46', category: 'sedan', uid: 'a067132c75f5456daa4f60c4001337d7', author: 'Lexyc16', license: 'CC BY-NC', source: 'https://sketchfab.com/3d-models/bmw-m3-e46-a067132c75f5456daa4f60c4001337d7' },
  { id: 'porsche-911-gt3-rs-2019', brand: 'Porsche', model: '911 GT3 RS (2019)', category: 'coupe', uid: '3081d37254f840a491cbacffae952b04', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/porsche-911-gt3-rs-2019-3081d37254f840a491cbacffae952b04' },
  { id: 'mercedes-a45-amg-2018', brand: 'Mercedes-Benz', model: 'A45 AMG (2018)', category: 'hatchback', uid: '9482f251f9c34a6e91d7777db5934cfc', author: 'Lexyc16', license: 'CC BY-NC', source: 'https://sketchfab.com/3d-models/mercedes-benz-a45-amg-2018-9482f251f9c34a6e91d7777db5934cfc' },
  { id: 'mercedes-a45s-amg-4matic-2020', brand: 'Mercedes-Benz', model: 'A45 S AMG 4Matic (2020)', category: 'hatchback', uid: 'e8b8c7a1f083407b9eb5772bc61dcac1', author: 'ddiaz-design', license: 'CC BY-NC-SA', source: 'https://sketchfab.com/3d-models/2020-mercedes-benz-a45-s-amg-4matic-e8b8c7a1f083407b9eb5772bc61dcac1' },
  { id: 'lamborghini-urus-2019', brand: 'Lamborghini', model: 'Urus (2019)', category: 'suv', uid: 'de9daa01eaf84f3f930fe5143501de44', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/lamborghini-urus-2019-de9daa01eaf84f3f930fe5143501de44' },
  { id: 'land-rover-discovery-sport-2020', brand: 'Land Rover', model: 'Discovery Sport (2020)', category: 'suv', uid: '2d0466b7f4a7403da48970307b43626f', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/land-rover-discovery-sport-2020-2d0466b7f4a7403da48970307b43626f' },
  { id: 'bmw-x5m-competition-2020', brand: 'BMW', model: 'X5 M Competition (2020)', category: 'suv', uid: '19aa46aacc1b480eb2b9868e2cd4c660', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/bmw-x5m-competition-2020-19aa46aacc1b480eb2b9868e2cd4c660' },
  { id: 'hyundai-veloster-n-2019', brand: 'Hyundai', model: 'Veloster N (2019)', category: 'hatchback', uid: '918213b6a2d64d38ad64b68bd8f302fa', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/hyundai-veloster-n-2019-918213b6a2d64d38ad64b68bd8f302fa' },
  { id: 'hyundai-i30-hatchback-2021', brand: 'Hyundai', model: 'i30 Hatchback (2021)', category: 'hatchback', uid: 'e6099de2b6e44a5ca55352c9bb07a671', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/hyundai-i30-hatchback-2021-e6099de2b6e44a5ca55352c9bb07a671' },
  { id: 'vw-arteon-2021', brand: 'Volkswagen', model: 'Arteon (2021)', category: 'sedan', uid: '6fd6354a152343f4bc55cb1c2136d0d7', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/volkswagen-arteon-2021-6fd6354a152343f4bc55cb1c2136d0d7' },
  { id: 'audi-rs5-sportback-2020', brand: 'Audi', model: 'RS5 Sportback (2020)', category: 'hatchback', uid: 'e06e71e893a242638654f3992f181016', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/audi-rs5-sportback-2020-e06e71e893a242638654f3992f181016' },
  { id: 'bmw-m2-cs-2020', brand: 'BMW', model: 'M2 CS (2020)', category: 'coupe', uid: 'd494504479f843a397dc80c2819e986d', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/bmw-m2-cs-2020-d494504479f843a397dc80c2819e986d' },
  { id: 'hyundai-tucson-2021', brand: 'Hyundai', model: 'Tucson (2021)', category: 'suv', uid: 'c564f16d7d3b4b2e8cb3b9a5624bd25e', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/hyundai-tucson-2021-c564f16d7d3b4b2e8cb3b9a5624bd25e' },
  { id: 'alfa-romeo-giulia-gtam-2021', brand: 'Alfa Romeo', model: 'Giulia GTAm (2021)', category: 'sedan', uid: '00e0900f0b644b87bf0013588c121f21', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/alfa-romeo-giulia-gtam-2021-00e0900f0b644b87bf0013588c121f21' },
  { id: 'bmw-7-series-m-long-2020', brand: 'BMW', model: '7 Series M Long (2020)', category: 'sedan', uid: '20c533d253f643beb719cfa2b7023d2b', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/bmw-7-series-m-long-2020-20c533d253f643beb719cfa2b7023d2b' },
  { id: 'bmw-6-series-gt-m-sport-2020', brand: 'BMW', model: '6 Series GT M-sport (2020)', category: 'hatchback', uid: '6d0d1d2356884685863e858894b6364e', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/bmw-6-series-gt-m-sport-2020-6d0d1d2356884685863e858894b6364e' },
  { id: 'toyota-supra-2020', brand: 'Toyota', model: 'Supra (2020)', category: 'coupe', uid: 'a375407213d6405bbd07bb8a04bffe28', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/toyota-supra-2020-a375407213d6405bbd07bb8a04bffe28' },
  { id: 'mercedes-s-class-coupe-2019', brand: 'Mercedes-Benz', model: 'S-Class Coupe (2019)', category: 'coupe', uid: '40082e8a307b4333bfd768bb366583c5', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/mercedes-s-class-coupe-2019-40082e8a307b4333bfd768bb366583c5' },
  { id: 'mercedes-g63-amg-2019', brand: 'Mercedes-Benz', model: 'G 63 AMG (2019)', category: 'suv', uid: 'e3b6615a2fab4389878b2fb92be37e49', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/mercedes-benz-g63-amg-2019-e3b6615a2fab4389878b2fb92be37e49' },
  { id: 'jaguar-f-pace-svr-2019', brand: 'Jaguar', model: 'F-Pace SVR (2019)', category: 'suv', uid: '71d3af6c297b4d6e97df1aef2dc96a41', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/jaguar-f-pace-svr-2019-71d3af6c297b4d6e97df1aef2dc96a41' },
  { id: 'mercedes-c63s-amg-coupe-2019', brand: 'Mercedes-Benz', model: 'C63 S AMG Coupe (2019)', category: 'coupe', uid: '1c41be4e17144202b085252e5776d054', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/mercedes-c63-s-amg-coupe-2019-1c41be4e17144202b085252e5776d054' },
  { id: 'mercedes-cls-amg-2022', brand: 'Mercedes-Benz', model: 'CLS AMG (2022)', category: 'coupe', uid: '1202e3dd546e4f668003277b47c4a3cc', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/mercedes-benz-cls-amg-2022-1202e3dd546e4f668003277b47c4a3cc' },
  { id: 'generic-luxury-suv-2019', brand: 'Generic', model: 'Luxury SUV (2019)', category: 'suv', uid: 'dbb56c610f5848aca7b19a072baa9f43', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/generic-luxury-suv-2019-dbb56c610f5848aca7b19a072baa9f43' },
  { id: 'audi-sq8-2019', brand: 'Audi', model: 'SQ8 (2019)', category: 'suv', uid: '5b5cd8d52e954ac2bdfbf11480a76c8a', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/audi-sq8-2019-5b5cd8d52e954ac2bdfbf11480a76c8a' },
  { id: 'audi-q3-sportback-2020', brand: 'Audi', model: 'Q3 Sportback (2020)', category: 'suv', uid: 'dca907a79cd74a25b284d8d12e3732ae', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/audi-q3-sportback-2020-dca907a79cd74a25b284d8d12e3732ae' },
  { id: 'mercedes-s-class-amg-2021', brand: 'Mercedes-Benz', model: 'S-Class AMG (2021)', category: 'sedan', uid: '47d0f7cb675347529aea747ac38f3fad', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/mercedes-benz-s-class-amg-2021-47d0f7cb675347529aea747ac38f3fad' },
  { id: 'toyota-land-cruiser-prado-2021', brand: 'Toyota', model: 'Land Cruiser Prado (2021)', category: 'suv', uid: 'b7df62bb069c44a18cebdeaec1d41a03', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/toyota-land-crusier-prado-2021-b7df62bb069c44a18cebdeaec1d41a03' },
  { id: 'audi-e-tron-sportback-sline-2021', brand: 'Audi', model: 'e-tron Sportback S-Line (2021)', category: 'suv', uid: 'af0018f62c62451cbcbd74d769cd686b', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/audi-e-tron-sportback-sline-2021-af0018f62c62451cbcbd74d769cd686b' },
  { id: 'vw-nivus-2021', brand: 'Volkswagen', model: 'Nivus (2021)', category: 'hatchback', uid: '0c570ea08943467fa519d1823e9a7e53', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/volkswagen-nivus-2021-0c570ea08943467fa519d1823e9a7e53' },
  { id: 'porsche-panamera-gts-2019', brand: 'Porsche', model: 'Panamera GTS (2019)', category: 'sedan', uid: 'eee4b9e19a3b47eb928388d2745a220a', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/porsche-panamera-gts-2019-eee4b9e19a3b47eb928388d2745a220a' },
  { id: 'porsche-taycan-2020', brand: 'Porsche', model: 'Taycan (2020)', category: 'coupe', uid: '58eabf784de44202b7b73abf9da78549', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/porsche-taycan-2020-58eabf784de44202b7b73abf9da78549' },
  { id: 'porsche-cayenne-gts-coupe-2020', brand: 'Porsche', model: 'Cayenne GTS Coupe (2020)', category: 'suv', uid: 'c56a010057c84653b300659caed1bd1d', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/porsche-cayenne-gts-coupe-2020-c56a010057c84653b300659caed1bd1d' },
  { id: 'rolls-royce-cullinan-2019', brand: 'Rolls-Royce', model: 'Cullinan (2019)', category: 'suv', uid: '4f157680d80e400aa0854dbde25b5905', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/rolls-royce-cullinan-2019-4f157680d80e400aa0854dbde25b5905' },
  { id: 'bmw-m8-competition-coupe-2020', brand: 'BMW', model: 'M8 Competition Coupe (2020)', category: 'coupe', uid: '0c01f4ad5d55461397aef3cb294f0456', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/bmw-m8-competition-coupe-2020-0c01f4ad5d55461397aef3cb294f0456' },
  { id: 'bmw-x6m-competition-2020', brand: 'BMW', model: 'X6 M Competition (2020)', category: 'suv', uid: '163fa6278a41469c9caa68e429864543', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/bmw-x6m-competition-2020-163fa6278a41469c9caa68e429864543' },
  { id: 'bmw-ix3-2021', brand: 'BMW', model: 'iX3 (2021)', category: 'suv', uid: '36eddd437f72494685623861d8d8bf6d', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/bmw-ix3-2021-36eddd437f72494685623861d8d8bf6d' },
  { id: 'bmw-x7-2019', brand: 'BMW', model: 'X7 (2019)', category: 'suv', uid: 'e38b804794bb4c4083c01049ca5d43a2', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/bmw-x7-2019-e38b804794bb4c4083c01049ca5d43a2' },
  { id: 'audi-q8-sline-2019', brand: 'Audi', model: 'Q8 S-Line (2019)', category: 'suv', uid: 'd205c5a4b65a48a89589d21de6776945', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/lowpoly-audi-q8-s-line-2019-d205c5a4b65a48a89589d21de6776945' },
  { id: 'lamborghini-aventador-svj-2019', brand: 'Lamborghini', model: 'Aventador SVJ (2019)', category: 'coupe', uid: 'c2366f3d17f54276be569efec1a93561', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/lowpoly-lamborghini-aventador-svj-2019-c2366f3d17f54276be569efec1a93561' },
  { id: 'mclaren-765lt-2021', brand: 'McLaren', model: '765LT (2021)', category: 'coupe', uid: '96c6bb14737f4c7b9862496d9e3eaa4b', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/mclaren-765lt-2021-96c6bb14737f4c7b9862496d9e3eaa4b' },
  { id: 'bugatti-chiron-pur-sport-2021', brand: 'Bugatti', model: 'Chiron Pur Sport (2021)', category: 'coupe', uid: 'dbba6981d9fc4394a58ef7dcae62ad4d', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/bugatti-chiron-pur-sport-2021-dbba6981d9fc4394a58ef7dcae62ad4d' },
  { id: 'land-rover-discovery-sport-hse-2019', brand: 'Land Rover', model: 'Discovery Sport HSE (2019)', category: 'suv', uid: 'e669243f0a2f479dad2a2b59f7152c9d', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/land-rover-discovery-sport-hse-2019-e669243f0a2f479dad2a2b59f7152c9d' },
  { id: 'maserati-levante-trofeo-2019', brand: 'Maserati', model: 'Levante Trofeo (2019)', category: 'suv', uid: '7941c076227b4599ad8f95974b59302e', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/maserati-levante-trofeo-2019-7941c076227b4599ad8f95974b59302e' },
  { id: 'lamborghini-huracan-evo-2019', brand: 'Lamborghini', model: 'Huracán EVO (2019)', category: 'coupe', uid: 'b1dc0877da6c490ebf8f8c5464904bc3', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/lamborghini-huracan-evo-2019-b1dc0877da6c490ebf8f8c5464904bc3' },
  { id: 'vw-touareg-2019', brand: 'Volkswagen', model: 'Touareg (2019)', category: 'suv', uid: '7f8f7de393c84ad9a6d456e0d763db5d', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/volkswagen-touareg-2019-7f8f7de393c84ad9a6d456e0d763db5d' },
  { id: 'vw-tiguan-2021', brand: 'Volkswagen', model: 'Tiguan (2021)', category: 'suv', uid: '0a26d3337427406d85d4781f8be73bc1', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/volkswagen-tiguan-2021-0a26d3337427406d85d4781f8be73bc1' },
  { id: 'audi-a5-coupe-2020', brand: 'Audi', model: 'A5 Coupe (2020)', category: 'coupe', uid: '6fe670b9fb0a466f8d1beef31f289d00', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/audi-a5-coupe-2020-6fe670b9fb0a466f8d1beef31f289d00' },
  { id: 'mercedes-amg-gt-black-series-2021', brand: 'Mercedes-Benz', model: 'GT Black Series (2021)', category: 'coupe', uid: '5828a1d921ba478f985edbd3debd5338', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/mercedes-amg-gt-black-series-2021-low-poly-5828a1d921ba478f985edbd3debd5338' },
  { id: 'mercedes-s-class-long-2021', brand: 'Mercedes-Benz', model: 'S-Class Long (2021)', category: 'sedan', uid: 'b6ada0ff62bb43079aa64773902dad32', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/mercedes-benz-s-class-long-2021-b6ada0ff62bb43079aa64773902dad32' },
  { id: 'bmw-e28-525i-1986', brand: 'BMW', model: 'E28 525i (1986)', category: 'sedan', uid: '16c7b3bd0d4f41019d5c0b8f98c13981', author: 'rickymovement', license: 'Verify on Sketchfab', source: 'https://sketchfab.com/3d-models/1986-bmw-e28-525i-16c7b3bd0d4f41019d5c0b8f98c13981' },
  { id: 'skoda-kushaq-2021', brand: 'Škoda', model: 'Kushaq (2021)', category: 'suv', uid: '31fe41facdd14b8c8456c4f206694f63', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/skoda-kushaq-2021-31fe41facdd14b8c8456c4f206694f63' },
  { id: 'skoda-octavia-sedan-2020', brand: 'Škoda', model: 'Octavia Sedan (2020)', category: 'sedan', uid: '0a6f0193b2e445c49e5b596b3468752d', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/skoda-octavia-sedan-2020-0a6f0193b2e445c49e5b596b3468752d' },
  { id: 'alfa-romeo-stelvio-ti-2020', brand: 'Alfa Romeo', model: 'Stelvio Ti (2020)', category: 'suv', uid: 'df99564e71fb449d99f69c0bbf791bf6', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/alfa-romeo-stelvio-ti-2020-df99564e71fb449d99f69c0bbf791bf6' },
  { id: 'renault-megane-2020', brand: 'Renault', model: 'Megane (2020)', category: 'hatchback', uid: 'a03771e6ccc1411d84aad84d80a6dd97', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/renault-megane-2020-a03771e6ccc1411d84aad84d80a6dd97' },
  { id: 'renault-clio-rs-line-2020', brand: 'Renault', model: 'Clio RS Line (2020)', category: 'hatchback', uid: '18d981937b944fa6bc07d54230ae4972', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/renault-clio-rs-line-2020-18d981937b944fa6bc07d54230ae4972' },
  { id: 'audi-rs-q8', brand: 'Audi', model: 'RS Q8', category: 'suv', uid: '5de00c3c72d14050b4baedf0897ade23', author: 'NLM-Group', license: 'Standard', source: 'https://sketchfab.com/3d-models/audi-rs-q8-5de00c3c72d14050b4baedf0897ade23' },
  { id: 'volvo-xc40-recharge-2020', brand: 'Volvo', model: 'XC40 Recharge (2020)', category: 'suv', uid: 'c6c616c37d024d7b8f35720b179e58ef', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/volvo-xc40-recharge-2020-c6c616c37d024d7b8f35720b179e58ef' },
  { id: 'volvo-xc90-r-design-2020', brand: 'Volvo', model: 'XC90 R-Design (2020)', category: 'suv', uid: '22db827577944600b8dc336ba9db5646', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/volvo-xc90-r-design-2020-22db827577944600b8dc336ba9db5646' },
  { id: 'volvo-xc60-2022', brand: 'Volvo', model: 'XC60 (2022)', category: 'suv', uid: 'd882db0be5f84b7b85b85a334054a55d', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/volvo-xc60-2022-d882db0be5f84b7b85b85a334054a55d' },
  { id: 'smart-eq-fortwo-2020', brand: 'Smart', model: 'EQ Fortwo (2020)', category: 'hatchback', uid: '2edb7c9060f241b1afc6a36c7b7cd1c2', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/smart-eq-fortwo-2020-2edb7c9060f241b1afc6a36c7b7cd1c2' },
  { id: 'mini-cooper-s-5-door-2022', brand: 'Mini', model: 'Cooper S 5-Door (2022)', category: 'hatchback', uid: 'ef8094417c5a43d09279379c327051c7', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/mini-cooper-s-5-door-2022-ef8094417c5a43d09279379c327051c7' },
  { id: 'vw-id4-1st-edition-regular-2021', brand: 'Volkswagen', model: 'ID.4 1st Edition Regular (2021)', category: 'suv', uid: '4f05f4518f554ef188d2ddd49e226df4', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/volkswagen-id4-1st-edition-regular-2021-4f05f4518f554ef188d2ddd49e226df4' },
  { id: 'land-rover-defender-110-2020', brand: 'Land Rover', model: 'Defender 110 (2020)', category: 'suv', uid: '1aa1683d9b1845e7ab631e65aa63ae1f', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/land-rover-defender-110-2020-1aa1683d9b1845e7ab631e65aa63ae1f' },
  { id: 'toyota-c-hr-gr-sport-2021', brand: 'Toyota', model: 'C-HR GR Sport (2021)', category: 'suv', uid: 'f426a2f495fc41c8aaef33574d232567', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/toyota-c-hr-gr-sport-2021-f426a2f495fc41c8aaef33574d232567' },
  { id: 'mitsubishi-eclipse-cross-us-2022', brand: 'Mitsubishi', model: 'Eclipse Cross US (2022)', category: 'suv', uid: 'a421f4e505c945e7b8fd81cd40be027d', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/mitsubishi-eclipse-cross-us-2022-a421f4e505c945e7b8fd81cd40be027d' },
  { id: 'hyundai-bayon-2022', brand: 'Hyundai', model: 'Bayon (2022)', category: 'suv', uid: 'e075522ff7d547e38d0cb4e1279a8782', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/hyundai-bayon-2022-e075522ff7d547e38d0cb4e1279a8782' },
  { id: 'honda-civic-sedan-2022', brand: 'Honda', model: 'Civic Sedan (2022)', category: 'sedan', uid: 'db60ed8ca5074803b8225fd213c423ea', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/honda-civic-sedan-2022-db60ed8ca5074803b8225fd213c423ea' },
  { id: 'seat-arona-2022', brand: 'SEAT', model: 'Arona (2022)', category: 'suv', uid: '7dfe02b492904c3c8649d238f257c54c', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/seat-arona-2022-7dfe02b492904c3c8649d238f257c54c' },
  { id: 'seat-ibiza-2022', brand: 'SEAT', model: 'Ibiza (2022)', category: 'hatchback', uid: 'f5a578ada9f246c399cc6805aa0a31ca', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/seat-ibiza-2022-f5a578ada9f246c399cc6805aa0a31ca' },
  { id: 'cupra-formentor-2021', brand: 'CUPRA', model: 'Formentor (2021)', category: 'suv', uid: 'fbb89efad34e4e7983234f7c95742413', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/cupra-formentor-2021-fbb89efad34e4e7983234f7c95742413' },
  { id: 'skoda-kodiaq-rs-2019', brand: 'Škoda', model: 'Kodiaq RS (2019)', category: 'suv', uid: 'ec321d6b4eb44be3b8b249dbfab75ca1', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/skoda-kodiaq-rs-2019-ec321d6b4eb44be3b8b249dbfab75ca1' },
  { id: 'skoda-superb-2020', brand: 'Škoda', model: 'Superb (2020)', category: 'sedan', uid: '4987649aaa1142c3b21e0e5dc60db972', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/skoda-superb-2020-4987649aaa1142c3b21e0e5dc60db972' },
  { id: 'skoda-scala-2019', brand: 'Škoda', model: 'Scala (2019)', category: 'hatchback', uid: '7c38b9db28024c8b9ffb0f1dee398a36', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/skoda-scala-2019-7c38b9db28024c8b9ffb0f1dee398a36' },
  { id: 'skoda-octavia-sedan-rs-2020', brand: 'Škoda', model: 'Octavia Sedan RS (2020)', category: 'sedan', uid: 'a5b1aa4f5f9548289af21c6e69ad6a8b', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/skoda-octavia-sedan-rs-2020-a5b1aa4f5f9548289af21c6e69ad6a8b' },
  { id: 'fiat-500-2021', brand: 'Fiat', model: '500 (2021)', category: 'hatchback', uid: '169f7f1f28224a028d420268e74576d9', author: 'SQUIR3D', license: 'Editorial', source: 'https://sketchfab.com/3d-models/fiat-500-2021-169f7f1f28224a028d420268e74576d9' },
  { id: 'fiat-126p', brand: 'Fiat', model: 'Fiat 126p', category: 'hatchback', uid: 'edc1b9d866484e048b4c54d917cca900', author: 'TinoD2', license: 'CC BY', source: 'https://sketchfab.com/3d-models/polski-fiat-fiat-126p-edc1b9d866484e048b4c54d917cca900' },
  { id: 'fiat-500f-1965', brand: 'Fiat', model: '500F (1965)', category: 'hatchback', uid: '91c9a625d0c24026b266fbe68352e6fa', author: 'ddiaz-design', license: 'CC BY-NC-SA (verify)', source: 'https://sketchfab.com/3d-models/1965-fiat-500f-91c9a625d0c24026b266fbe68352e6fa' },
];

// Mustang Improved remains first and untouched. Every other candidate is individually calibrated after live material inspection.
const APPROVED_CAR_MODEL_ORDER = [
  'porsche-911-gt3-rs-2019', 'porsche-911-930', 'porsche-panamera-gts-2019', 'porsche-taycan-2020',
  'porsche-cayenne-gts-coupe-2020', 'audi-rs6-avant', 'audi-a3-2021', 'audi-a4', 'audi-a4-sedan-2020', 'audi-a6-s-line-2019', 'audi-tt-coupe-2019', 'audi-s3-2007',
  'audi-rs5-sportback-2020', 'audi-sq8-2019', 'audi-q3-sportback-2020', 'audi-e-tron-sportback-sline-2021',
  'audi-q8-sline-2019', 'audi-rs-q8', 'audi-a5-coupe-2020', 'seat-arona-2022', 'seat-ibiza-2022', 'cupra-formentor-2021', 'skoda-octavia-2005', 'skoda-octavia-sedan-2020', 'skoda-octavia-sedan-rs-2020', 'smart-eq-fortwo-2020', 'skoda-kushaq-2021', 'skoda-scala-2019', 'skoda-superb-2020', 'skoda-kodiaq-rs-2019', 'ford-mustang',
  'lamborghini-urus-2019',
  'lamborghini-aventador-svj-2019', 'lamborghini-huracan-evo-2019', 'mercedes-g63-2025', 'mercedes-a45s-amg-4matic-2020',
  'mercedes-s-class-coupe-2019', 'mercedes-g63-amg-2019', 'mercedes-c63s-amg-coupe-2019', 'mercedes-cls-amg-2022', 'mercedes-s-class-amg-2021', 'mercedes-s-class-long-2021',
  'mercedes-amg-gt-black-series-2021', 'mini-cooper-s-5-door-2022', 'mitsubishi-eclipse-cross-us-2022', 'vw-golf-gti-mk2', 'vw-golf-gte-5-door-2020', 'vw-passat-pro-2025', 'vw-passat-gte-2020', 'vw-arteon-2021',
  'vw-nivus-2021', 'vw-id4-1st-edition-regular-2021', 'vw-touareg-2019', 'vw-tiguan-2021', 'volvo-xc40-recharge-2020', 'volvo-xc60-2022', 'volvo-xc90-r-design-2020', 'fiat-tipo-2021', 'fiat-500-2021', 'fiat-500f-1965', 'fiat-126p', 'citroen-c3-2020',
  'opel-corsa-gsi-2019', 'opel-insignia-2020', 'opel-grandland-x-2019', 'bmw-e28-525i-1986', 'bmw-x6-m-2016',
  'bmw-m5-e60-2009', 'bmw-x5m-competition-2020', 'bmw-m2-cs-2020', 'bmw-7-series-m-long-2020',
  'bmw-6-series-gt-m-sport-2020', 'bmw-m8-competition-coupe-2020', 'bmw-x6m-competition-2020', 'bmw-ix3-2021',
  'bmw-x7-2019', 'land-rover-discovery-sport-2020', 'land-rover-discovery-sport-hse-2019', 'land-rover-defender-110-2020', 'hyundai-veloster-n-2019', 'hyundai-i30-hatchback-2021', 'honda-civic-sedan-2022', 'hyundai-bayon-2022',
  'hyundai-tucson-2021', 'alfa-romeo-giulia-gtam-2021', 'alfa-romeo-stelvio-ti-2020', 'toyota-supra-2020', 'toyota-c-hr-gr-sport-2021', 'toyota-land-cruiser-prado-2021',
  'jaguar-f-pace-svr-2019', 'generic-luxury-suv-2019', 'renault-megane-2020', 'renault-clio-rs-line-2020', 'rolls-royce-cullinan-2019', 'mclaren-765lt-2021',
  'bugatti-chiron-pur-sport-2021', 'maserati-levante-trofeo-2019'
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

// Body wrap is painted a pure target color (no original-color mixing).

// Paint a painted body panel with a target color and finish. Shared by the
// main body, mirror housings and the roof so every part blends consistently
// with the existing wrap rendering.
function paintSurfaceMaterial(original: SketchfabMaterial, color: string, finish: { roughness: number; metalness: number }) {
  const updated = JSON.parse(JSON.stringify(original)) as SketchfabMaterial;
  updated.channels = updated.channels || {};
  const key = materialColorChannel(updated);
  const old = { ...(updated.channels[key] || {}) } as Record<string, unknown>;
  // Strip any original painted texture so it cannot bleed into / mix with the chosen wrap color.
  delete old.texture; delete old.textureUid; delete old.texture_url; delete old.textureUrl;
  const target = rgb(color);
  const targetRgb = target.slice(0, 3).map((v: number) => Math.max(0, Math.min(1, v)));
  // Paint the body a pure target color — do not mix in the original base color.
  updated.channels[key] = { ...old, enable: true, color: targetRgb };
  // Some Sketchfab models keep original paint in legacy `DiffuseColor`, PBR `DiffusePBR`,
  // and `DiffuseIntensity`, even when `AlbedoPBR` exists. Reset every original-color path
  // to the chosen wrap color instead of letting the factory hue bleed through / mix.
  updated.channels.DiffuseColor = { ...(updated.channels.DiffuseColor || {}), enable: true, color: targetRgb };
  updated.channels.DiffusePBR = { ...(updated.channels.DiffusePBR || {}), enable: true, color: targetRgb };
  updated.channels.DiffuseIntensity = { ...(updated.channels.DiffuseIntensity || {}), enable: true, factor: 1, color: [1, 1, 1] };
  updated.channels.RoughnessPBR = { ...(updated.channels.RoughnessPBR || {}), enable: true, factor: finish.roughness };
  updated.channels.MetalnessPBR = { ...(updated.channels.MetalnessPBR || {}), enable: true, factor: finish.metalness };
  // Reset original factory clearcoat tint / extra reflection paths. Comparison with
  // working `Car Paint - All Colors` (Audi A4 B5): neutral tint, no reflectivity,
  // thickness reset, low clearcoat; do not leave original paint clearcoat tint.
  updated.channels.ClearCoat = { ...(updated.channels.ClearCoat || {}), factor: 0.1, tint: [0, 0, 0], thickness: 1, reflectivity: 0 };
  updated.channels.ClearCoatRoughness = { ...(updated.channels.ClearCoatRoughness || {}), enable: true, factor: 0.04 };
  // RoughnessPBR + GlossinessPBR are mutually exclusive; use roughness chosen by wrap finish.
  updated.channels.GlossinessPBR = { ...(updated.channels.GlossinessPBR || {}), enable: false };
  // Avoid original color bleeding through emissive / matcap / legacy color paths.
  updated.channels.EmitColor = { ...(updated.channels.EmitColor || {}), enable: false, color: [0, 0, 0], factor: 0 };
  updated.channels.EmissiveColor = { ...(updated.channels.EmissiveColor || {}), enable: false, color: [0, 0, 0], factor: 0 };
  updated.channels.EmissivePBR = { ...(updated.channels.EmissivePBR || {}), enable: false, factor: 0 };
  updated.channels.Matcap = { ...(updated.channels.Matcap || {}), enable: false };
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
  // No white/blue mixing: pure `tint`, no original base + no original glass texture/emissive.
  const mixed = tint.slice(0, 3).map((value: number) => Math.max(0, Math.min(1, value)));
  const cleaned = { ...(existing as Record<string, unknown>) };
  delete cleaned.texture; delete cleaned.textureUid; delete cleaned.texture_url; delete cleaned.textureUrl;
  material.channels[channelName] = { ...cleaned, enable: true, color: mixed };
  material.channels.EmissiveColor = { ...(material.channels.EmissiveColor || {}), enable: false, color: [0, 0, 0], factor: 0 };
  material.channels.EmissivePBR = { ...(material.channels.EmissivePBR || {}), enable: false, factor: 0 };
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
function tintMaterial(original: SketchfabMaterial, darkness: number, film: 'vlt' = 'vlt', options: { applyOpacity?: boolean; blendOverride?: number; calibration?: 'audi-a4' | 'mercedes-g63' | 'vw-golf-gti-mk2' | 'audi-rs6-avant' | 'vw-passat-pro-2025' } = {}) {
  // The user-facing percentage is the total darkness of glass + film.
  // Bare car glass is already 18%; the film adds the difference shown in the UI.
  const standardStops: Record<number, { color: string; opacity: number; blend: number }> = {
    12: { color: '#C2CBD3', opacity: 0.12, blend: 0.10 },
    30: { color: '#000000', opacity: 0.30, blend: 0.52 },
    50: { color: '#000000', opacity: 0.70, blend: 0.66 },
    65: { color: '#000000', opacity: 0.85, blend: 0.76 },
    // 85 clean black, slightly lighter than 95.
    85: { color: '#000000', opacity: 0.96, blend: 0.92 },
    95: { color: '#000000', opacity: 0.99, blend: 0.94 },
  };
  // Audi A4 (B5): keep its calibrated tone, with darkness aligned to percentage.
  const audiStops: Record<number, { color: string; opacity: number; blend: number }> = {
    12: { color: '#2A3037', opacity: 0.24, blend: 0.78 },
    30: { color: '#000000', opacity: 0.30, blend: 0.82 },
    50: { color: '#000000', opacity: 0.70, blend: 0.88 },
    65: { color: '#000000', opacity: 0.85, blend: 0.92 },
    85: { color: '#000000', opacity: 0.96, blend: 0.95 },
    95: { color: '#000000', opacity: 0.99, blend: 0.97 },
  };
  // Calibrated vehicles: keep tone, but make each percentage visually accurate.
  const mercedesG63Stops: Record<number, { color: string; opacity: number; blend: number }> = {
    12: { color: '#C2CBD3', opacity: 0.12, blend: 0.10 },
    30: { color: '#000000', opacity: 0.30, blend: 0.24 },
    50: { color: '#000000', opacity: 0.70, blend: 0.42 },
    65: { color: '#000000', opacity: 0.85, blend: 0.56 },
    85: { color: '#000000', opacity: 0.96, blend: 0.74 },
    95: { color: '#000000', opacity: 0.99, blend: 0.86 },
  };
  // Golf GTI / RS6 calibrated anchor: same precise tinting logic as standardStops.
  const sixtyFiveAnchorStops: Record<number, { color: string; opacity: number; blend: number }> = {
    12: { color: '#C2CBD3', opacity: 0.12, blend: 0.10 },
    30: { color: '#000000', opacity: 0.30, blend: 0.52 },
    50: { color: '#000000', opacity: 0.70, blend: 0.66 },
    65: { color: '#000000', opacity: 0.85, blend: 0.76 },
    85: { color: '#000000', opacity: 0.96, blend: 0.92 },
    95: { color: '#000000', opacity: 0.99, blend: 0.94 },
  };
  // Passat calibrated anchor: percentage-aligned darkness.
  const eightyFiveAnchorStops: Record<number, { color: string; opacity: number; blend: number }> = {
    12: { color: '#C2CBD3', opacity: 0.12, blend: 0.10 },
    30: { color: '#000000', opacity: 0.30, blend: 0.24 },
    50: { color: '#000000', opacity: 0.70, blend: 0.42 },
    65: { color: '#000000', opacity: 0.85, blend: 0.56 },
    85: { color: '#000000', opacity: 0.96, blend: 0.74 },
    95: { color: '#000000', opacity: 0.99, blend: 0.86 },
  };
  const stops = options.calibration === 'mercedes-g63' || options.calibration === 'vw-golf-gti-mk2' || options.calibration === 'audi-rs6-avant'
    ? (options.calibration === 'mercedes-g63' ? mercedesG63Stops : sixtyFiveAnchorStops)
    : options.calibration === 'vw-passat-pro-2025' ? eightyFiveAnchorStops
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
  const tint = color;
  return setMaterialTint(original, tint, {
    blend: options.blendOverride ?? ((options.calibration === 'mercedes-g63' || options.calibration === 'vw-golf-gti-mk2' || options.calibration === 'audi-rs6-avant' || options.calibration === 'vw-passat-pro-2025') ? calibratedBlend : options.calibration === 'audi-a4' ? audiBlend : calibratedBlend),
    // Keep glazing glossy and non-metallic to avoid a pale, plastic haze.
    // Real tinted glass stays reflective, so every model gets a low roughness
    // and zero metalness unless it has a dedicated calibration preset.
    roughness: options.calibration === 'audi-a4' ? 0.08 : 0.04,
    metalness: 0,
    opacity: film === 'vlt' && options.applyOpacity !== false ? opacity : undefined,
  });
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

// Per-model body-paint materials to always accept for wrap recoloring, even when
// the model does not name them `paint`/`body`. Confirmed from live Sketchfab
// getMaterialList for Mercedes-Benz A45 S AMG 4Matic 2020: id 9 `MAT_A45_S_Black_010`,
// id 6 `MAT_A45_S_Base_074`. Glass ids are excluded separately. NOTE: per-model
// body ids are listed here for manual verification; they do not change the glass logic.
const MODEL_BODY_MATERIAL_IDS: Record<string, number[]> = {
  'mercedes-a45s-amg-4matic-2020': [9, 6],
};

// Optional custom plate image URL (same-origin + CORS-friendly). Empty = leave
// the original plate. NOT a user-facing control. Applied to every model that
// exposes a separate `plate` material.
const PLATE_TEXTURE_URL = '/tintology-plate.png';

//function isGlassLikeName(name = '') { return /glass|window|windshield|windscreen|glazing|fenster|vitre|parabrisas|стакл|стакло/i.test(name); }
function isGlassLikeName(name = '') { return /glass|window|windshield|windscreen|glazing|fenster|vitre|parabrisas|стакл|стакло/i.test(name); }
function isSafeBodyCandidate(material: SketchfabMaterial) {
  const name = material.name || '';
  return !isGlassLikeName(name) && !/(sill|threshold|rocker|step|door.?step|door.?sill|trim|moulding|molding|seal|rubber|weatherstrip|frame|pillar|wheel|tire|tyre|rim|mirror|head.?light|tail.?light|lamp|lens|interior|seat|dashboard|steering|grille|exhaust|underbody|chassis.?under)/i.test(name) && /car.?paint|body.?paint|paint|bodywork|body|exterior|shell|main.?color|kuzov|karoser|lak|fender|bonnet|hood|bumper|vehicle.?paint|outer.?body|mesh.?body|painted/i.test(name);
}

function isNonWindowLightMaterial(material: SketchfabMaterial) {
  const name = material.name || '';
  // Headlights, taillights, stop lights, lamps, lenses, indicators, fog/day/running
  // lights and similar light housings are NOT window glass. Never darken them
  // together with side/rear windows. Covers common Sketchfab names (`lights`,
  // `r_lights`, `d_lights`, `stop`, `farovi`, `stopovi`, `farov`, `lamp`, etc.).
  return /(head.?light|headlamp|tail.?light|rear.?light|front.?light|fog.?light|day.?light|running.?light|parking.?light|indicator|turn.?signal|turnsignal|blinker|side.?light|stop.?light|brake.?light|stop|farovi|farov|stopovi|lampi|light|lights|lamp|lens|reflector)/i.test(name);
}

function isSafeGlassCandidate(material: SketchfabMaterial) {
  const name = material.name || '';
  return !isNonWindowLightMaterial(material) && !NON_GLASS_MATERIAL_NAME.test(name) && !/mirror.?glass/i.test(name);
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
  const [selectedModelId, setSelectedModelId] = useState('porsche-911-gt3-rs-2019');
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
  const [selectedWrapId, setSelectedWrapId] = useState('3m-2080-gloss-black');
  const selectedWrap = WRAP_PRODUCTS.find((p) => p.id === selectedWrapId) || WRAP_PRODUCTS[0];
  // Gradient swatches (e.g. ColorFlow) fall back to their first colour so the
  // 3D body still renders a real shade instead of a placeholder grey.
  const swatchValue = selectedWrap?.swatch || '';
  const flatSwatch = /^#[0-9a-fA-F]{6}$/.test(swatchValue)
    ? swatchValue
    : (swatchValue.match(/#[0-9a-fA-F]{6}/) || [])[0] || '#202329';
  const rawWrapColor = flatSwatch;
  // Normalize near-black wrap swatches to true black so the render does not
  // become charcoal after the original material color is blended in.
  const isBlackWrap = /black/i.test(`${selectedWrap?.name || ''} ${selectedWrap?.color || ''} ${selectedWrap?.id || ''}`) && !/carbon/i.test(`${selectedWrap?.name || ''} ${selectedWrap?.color || ''} ${selectedWrap?.id || ''}`);
  const wrapColor = isBlackWrap ? '#000000' : rawWrapColor;
  const wrapBrands = WRAP_BRAND_ORDER.filter((brand) => WRAP_PRODUCTS.some((p) => p.brand === brand));
  const brandWraps = WRAP_PRODUCTS.filter((p) => p.brand === wrapBrand);
  const applyWrapVariant = (id: string) => {
    const product = WRAP_PRODUCTS.find((p) => p.id === id);
    setSelectedWrapId(id);
    const f = (product?.finish || '').toLowerCase();
    setWrapFinish(
      f.includes('colorflow') || f.includes('flip') || f.includes('chameleon') || f.includes('iridescent') ? 'colorflip'
        : f.includes('chrome') ? 'chrome'
        : f.includes('high gloss') ? 'highGloss'
        : f.includes('glitter') || f.includes('brushed') ? 'metallic'
        : f.includes('satin') ? 'satin'
        : f.includes('matte') ? 'matte'
        : f.includes('metallic') || f.includes('pearl') ? 'metallic'
        : f.includes('carbon') || f.includes('texture') ? 'texture'
        : 'gloss',
    );
  };
  const [wrapFinish, setWrapFinish] = useState('gloss');
// Only glass tint + body wrap remain.
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const studioLayoutRef = useRef<HTMLDivElement | null>(null);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isPseudoFullscreen, setIsPseudoFullscreen] = useState(false);
  const isStudioFullscreen = isNativeFullscreen || isPseudoFullscreen;
  useEffect(() => {
    const el = () => studioLayoutRef.current as any;
    const getFsEl = () => document.fullscreenElement || (document as any).webkitFullscreenElement || (document as any).msFullscreenElement || null;
    const syncFullscreen = () => setIsNativeFullscreen(getFsEl() === el());
    document.addEventListener('fullscreenchange', syncFullscreen);
    document.addEventListener('webkitfullscreenchange', syncFullscreen as any);
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
      document.removeEventListener('webkitfullscreenchange', syncFullscreen as any);
    };
  }, []);
  const toggleStudioFullscreen = async () => {
    const el = studioLayoutRef.current as any;
    if (!el) return;
    if (isPseudoFullscreen) { setIsPseudoFullscreen(false); return; }
    const getFsEl = () => document.fullscreenElement || (document as any).webkitFullscreenElement || (document as any).msFullscreenElement || null;
    const exit = (document as any).exitFullscreen || (document as any).webkitExitFullscreen || (document as any).msExitFullscreen;
    const request = el.requestFullscreen || el.webkitRequestFullscreen || el.webkitEnterFullscreen || el.msRequestFullscreen;
    try {
      if (getFsEl() === el) {
        if (exit) await exit.call(document);
        else setIsNativeFullscreen(false);
        return;
      }
      if (request) {
        await request.call(el);
        return;
      }
    } catch (error) {
      console.error('Tintology simulator fullscreen failed', error);
    }
    setIsPseudoFullscreen((v) => !v);
  };
  useEffect(() => {
    if (!isPseudoFullscreen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsPseudoFullscreen(false); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [isPseudoFullscreen]);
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
    return uniqueById([...namedSideAndRear, ...genericFallback, ...manual])
      .filter((material) => !isNonWindowLightMaterial(material));
  }, [materialRoles, materials, manualGlassByModel, selectedModelId]);
  const getBodyTargets = useCallback(() => {
    const confirmedGlassIds = new Set((MODEL_GLASS_MATERIAL_IDS[selectedModelId]?.all || []));
    const modelBodyIds = new Set(MODEL_BODY_MATERIAL_IDS[selectedModelId] || []);
    return uniqueById([
      ...materialRoles.body.filter(isSafeBodyCandidate),
      ...materials.filter((material) => manualBodyIds.includes(material.stateSetID) && !confirmedGlassIds.has(material.stateSetID) && isSafeBodyCandidate(material)),
      // Per-model confirmed body-paint ids; not gated on name matching, glass excluded.
      ...materials.filter((material) => modelBodyIds.has(material.stateSetID) && !confirmedGlassIds.has(material.stateSetID) && !isGlassLikeName(material.name || '') && !/(wheel|tire|tyre|rim)/i.test(material.name || '')),
    ]);
  }, [materialRoles.body, materials, manualBodyIds, selectedModelId]);

  const getPlateTargets = useCallback(() => {
    // Separate plate materials across models: `plate`, `plate_front`, `plate_rear`,
    // `Newplate`, `Newplate_0`, `Registry_Plate`, etc. Match any material whose
    // name contains `plate`, but exclude plate holders / mounts / frames, not
    // actual printed license-plate surfaces. (Also tolerate `Registry_Plate_Holer`.)
    return uniqueById(materials.filter((material) => {
      const name = (material.name || '').toLowerCase();
      const plateName = name.includes('plate') || /(car.?number|number.?plate|registry.?plate|registration.?plate|registration|license.?plate|licen[sc]e|nummernschild|nummer.?schild)/i.test(name);
      return plateName && !isGlassLikeName(material.name || '') && !/(holder|holer|frame|mount|support|fixing)/i.test(name);
    }));
  }, [materials]);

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
    const applyPlateTexture = (material: SketchfabMaterial, url: string) => new Promise<void>((resolve) => {
      try {
        const addTexture = (api as unknown as { addTexture?: (src: string, cb: (err: unknown, ref: unknown) => void) => void }).addTexture;
        if (!addTexture) return resolve();
        void (async () => {
          let srcUrl = url;
          // Convert to a data URI to avoid CORS/format issues; Sketchfab accepts data URIs.
          try {
            const resp = await fetch(url);
            if (resp.ok) {
              const blob = await resp.blob();
              const dataUrl = await new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result || '')); r.onerror = rej; r.readAsDataURL(blob); });
              if (dataUrl.startsWith('data:')) srcUrl = dataUrl;
            }
          } catch { /* fall back to plain url */ }
          addTexture.call(api, srcUrl, (error: unknown, textureRef: unknown) => {
          if (error || !textureRef) return resolve();
          const cloned = JSON.parse(JSON.stringify(material)) as SketchfabMaterial;
          cloned.channels = cloned.channels || {};
          const key = materialColorChannel(cloned);
          const old = { ...(cloned.channels[key] || {}) } as Record<string, unknown>;
          delete old.textureUid; delete old.texture_url; delete old.textureUrl;
          cloned.channels[key] = { ...old, enable: true, color: [1, 1, 1], texture: { uid: String(textureRef) } };
          api.setMaterial(cloned, () => resolve());
          });
        })();
      } catch { resolve(); }
    });
    const applyGlassMaterial = async (original: SketchfabMaterial, updated: SketchfabMaterial) => {
      const api = apiRef.current;
      if (!api) return;
      let nodes: any[] = [];
      try {
        nodes = await new Promise<any[]>((resolve) => {
          api.getNodeMap((error, nodeMap) => {
            if (error || !nodeMap) return resolve([]);
            if (Array.isArray(nodeMap)) return resolve(nodeMap);
            if (typeof nodeMap === 'object') return resolve(Object.values(nodeMap));
            return resolve([]);
          });
        });
      } catch { nodes = []; }
      if (nodes.length === 0) { await applyMaterial(updated); return; }

      const originalMaterialID = original.id || original.materialID || original.uuid || original.name;
      const sharing = nodes.filter((node) => node?.type === 'Geometry' && node.materialID === originalMaterialID);
      if (sharing.length === 0) { await applyMaterial(updated); return; }

      const nodeName = (node: any) => String(node?.name || '');
      const isBlockedNode = (node: any) => {
        const named = { name: nodeName(node) } as SketchfabMaterial;
        return isNonWindowLightMaterial(named) || isFrontWindshieldCandidate(named) || /mirror/i.test(named.name || '');
      };
      const paintTargets = sharing.filter((node) => !isBlockedNode(node));
      if (paintTargets.length === 0) return; // shared original remains restored
      if (paintTargets.length === sharing.length) { await applyMaterial(updated); return; }

      // Conflict: this material is shared by window + non-window nodes. Do NOT
      // call setMaterial(original.id) for the whole shared material. Clone a
      // painted material + assign it only to paintable window nodes; lights,
      // stopovi/farovi, lenses, front windshield and other shared nodes keep original.
      await applyMaterial(original); // restore shared original first
      const cloned = JSON.parse(JSON.stringify(updated)) as SketchfabMaterial;
      cloned.name = `${original.name || 'glass'}_tintology_window`;
      const created = await new Promise<SketchfabMaterial | null>((resolve) => {
        api.createMaterial(cloned, (error, material) => resolve(error || !material ? null : material));
      });
      const createdID = created?.id || created?.materialID || created?.stateSetID;
      if (!createdID) return; // avoid accidentally darkening shared lights
      for (const target of paintTargets) {
        await new Promise<void>((resolve) => { api.assignMaterial(target, createdID, () => resolve()); });
      }
    };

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
          calibration: selectedModelId === 'audi-a4' ? 'audi-a4' : selectedModelId === 'mercedes-g63-2025' ? 'mercedes-g63' : selectedModelId === 'vw-golf-gti-mk2' ? 'vw-golf-gti-mk2' : selectedModelId === 'audi-rs6-avant' ? 'audi-rs6-avant' : selectedModelId === 'vw-passat-pro-2025' ? 'vw-passat-pro-2025' : undefined,
        });
        await applyGlassMaterial(original, updated);
      }
      const finish = WRAP_FINISHES.find((item) => item.id === wrapFinish) || WRAP_FINISHES[0];
      for (const original of getBodyTargets()) {
        if (cancelled || runId !== materialUpdateRunRef.current) return;
        await applyMaterial(paintSurfaceMaterial(original, wrapColor, finish));
      }
      // Optional custom license-plate image on models with a separate plate; automatic, no menu.
      if (PLATE_TEXTURE_URL) {
        const plateTargets = getPlateTargets();
        for (const original of plateTargets) {
          if (cancelled || runId !== materialUpdateRunRef.current) return;
          await applyPlateTexture(original, PLATE_TEXTURE_URL);
        }
      }
      // Safety restore: headlights, taillights, stop/farovi, lamps, lenses,
      // light housings and front windshield must never remain darkened by
      // window tint or shared-material side effects. Re-apply originals last.
      const restoreOriginalsLast = originalMaterialsRef.current.filter((original) => isNonWindowLightMaterial(original) || isFrontWindshieldCandidate(original));
      for (const original of restoreOriginalsLast) {
        if (cancelled || runId !== materialUpdateRunRef.current) return;
        await applyMaterial(original);
      }
    };
    void applyBothServices();
    return () => { cancelled = true; };
  }, [viewerStatus, effectiveGlassVlt, wrapColor, wrapFinish, selectedModelId, getGlassTargets, getBodyTargets, getPlateTargets]);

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
  const modelName = `${selectedModel.brand} ${selectedModel.model}`;

  const book = () => {
    const tintPreference = `Затемнување стакла: ${effectiveGlassVlt}%. Предното ветробранско стакло не се затемнува.`;
    const wrapPreference = `${selectedWrap?.brand || ''} · ${selectedWrap?.name || wrapColor} · ${(WRAP_FINISHES.find((f) => f.id === wrapFinish) || WRAP_FINISHES[0]).label}`;
    const serviceType = 'Затемнување стакла и Wrap, 3D конфигурација';
    const preference = `${tintPreference} | Wrap: ${wrapPreference}`;
    const note = `Избор од заедничкиот 3D Studio: ${tintPreference} Wrap: ${wrapPreference}. Опфат: каросерија. Тип: ${categoryLabel}. Финалната понуда се потврдува по преглед.`;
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

  return <section id="simulator" className="scroll-mt-24 border-t border-line py-20 lg:py-24">
    <div className="mx-auto max-w-7xl px-6 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <div className="font-mono text-xs text-fg-3">3D симулатор</div>
        <h2 className="mt-3 text-3xl font-medium leading-[1.15] tracking-[-0.01em] text-fg sm:text-4xl">Испробај затемнување и wrap на твојот автомобил</h2>
        <p className="mt-4 text-[15px] leading-relaxed text-fg-2">Избери автомобил, ротирај го во 3D и спореди нијанси и бои пред да закажеш. Стаклото без фолија е 18%, а избраниот процент е вкупното затемнување.</p>
      </div>

      <div ref={studioLayoutRef} className={`grid grid-cols-1 items-start gap-4 ${isStudioFullscreen ? 'overflow-y-auto bg-ink-900 p-4 sm:p-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(340px,.85fr)] lg:items-stretch' : 'lg:grid-cols-12'} ${isPseudoFullscreen ? 'fixed inset-0 z-[200]' : ''}`} style={isStudioFullscreen ? { width: '100vw', height: '100dvh' } : undefined}>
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
