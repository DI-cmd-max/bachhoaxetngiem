import content from './specimen-content.json';
export type StudySource={title:string;url:string};
export type SpecimenCard={id:string;title:string;scientific:string;group:'worm'|'malaria'|'fungus';imageId:string;observation:string;caveat:string;sources:StudySource[];lifecycleId?:string};
export type StainProtocol={id:string;title:string;subtitle:string;imageIds:string[];principle:string;steps:{title:string;text:string;time?:string}[];result:string;quality:string;pitfalls:string;sources:StudySource[]};
export type WormCycle={id:string;title:string;scientific:string;infective:string;diagnostic:string;transmission:string;steps:{title:string;text:string}[];note:string;sources:StudySource[]};
export const specimenCards=content.cards as SpecimenCard[];
export const stainProtocols=content.protocols as StainProtocol[];
export const wormCycles=content.cycles as WormCycle[];
