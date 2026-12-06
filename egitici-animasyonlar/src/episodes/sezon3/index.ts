// Sezon 3 bölümleri — her bölüm kendi dosyasında. Yazım rehberi: ../sezon1/README-SCHEMA.md
import type {Episode2} from '../../types';
import {s3e01} from './S3B01-Toplanti-Dosyasi';
import {s3e02} from './S3B02-Rapor-Nasil-Okunur';
import {s3e03} from './S3B03-Karot-Deligi';
import {s3e04} from './S3B04-Izinsiz-Ek-Kat';
import {s3e05} from './S3B05-Zemin-Neden-Onemli';

export const episodesS3: Episode2[] = [s3e01, s3e02, s3e03, s3e04, s3e05];
