import type { ImageMetadata } from 'astro';
import heroTechnician from '@/assets/images/hero_technician_1796116164637.jpg';
import servicePlumbing from '@/assets/images/service_plumbing_1796116164264.jpg';
import serviceElectrical from '@/assets/images/service_electrical_1796116164327.jpg';
import serviceHvac from '@/assets/images/service_hvac_1796116164528.jpg';
import serviceAppliances from '@/assets/images/service_appliances_1796116164677.jpg';
import serviceInstallations from '@/assets/images/service_installations_1796116166471.jpg';
import serviceRemodeling from '@/assets/images/service_remodeling_1796116166035.jpg';

export type MediaAsset = {
  src: ImageMetadata;
  alt: string;
};

export const heroPhoto: MediaAsset = {
  src: heroTechnician,
  alt: 'Técnico especializado a inspecionar instalações técnicas residenciais em latão e aço numa habitação moderna',
};

export const aboutPhoto: MediaAsset = {
  src: serviceRemodeling,
  alt: 'Acabamento arquitetónico em microcimento escuro com perfil em latão escovado e ferramentas de precisão',
};

export const servicePhotos: Record<string, MediaAsset> = {
  canalizacao: {
    src: servicePlumbing,
    alt: 'Misturadora de parede em latão e aço escovado instalada sobre lavatório em pedra escura',
  },
  eletricidade: {
    src: serviceElectrical,
    alt: 'Quadro elétrico residencial organizado com disjuntores identificados e interruptores pretos com acabamento dourado',
  },
  'avac-climatizacao': {
    src: serviceHvac,
    alt: 'Unidade de ar condicionado preto mate e manómetro técnico de diagnóstico AVAC',
  },
  eletrodomesticos: {
    src: serviceAppliances,
    alt: 'Eletrodomésticos encastrados em aço escovado com ligações hidráulicas em latão',
  },
  'montagens-instalacoes': {
    src: serviceInstallations,
    alt: 'Técnico a alinhar ferragens metálicas em roupeiro de madeira escura com nível laser',
  },
  'construcao-remodelacoes': {
    src: serviceRemodeling,
    alt: 'Revestimento contínuo escuro com perfis metálicos em latão escovado e medidor laser',
  },
};
