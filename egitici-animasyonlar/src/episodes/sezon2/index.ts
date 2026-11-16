// Sezon 2 bölümleri — her bölüm kendi dosyasında. Yazım rehberi: README-SCHEMA.md
// Composition id'leri: <id>-dikey (1080×1920) ve <id>-yatay (1920×1080). Hiçbir bölüm otomatik yayınlanmaz.
import type {Episode2} from '../../types';
import {s2b01} from './S2B01-Az-Hasarli-Riskli-Mi';
import {s2b02} from './S2B02-eDevlet-Kayit-Yoksa';
import {s2b03} from './S2B03-Donati-Korozyonu';
import {s2b04} from './S2B04-Duvarda-Catlak';
import {s2b05} from './S2B05-Kisa-Kolon';
import {demo} from './_demo';

export const episodes2: Episode2[] = [s2b01, s2b02, s2b03, s2b04, s2b05];
/** Motor demosu (yayın için değil): S2DEMO-dikey / S2DEMO-yatay */
export const demoEpisode: Episode2 = demo;
