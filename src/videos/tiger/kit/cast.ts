// Cast for "raised by tigers". The hero keeps the series' orange hair.
import type {Look, Pose} from '../../lang/kit/Person';
import {STAND} from '../../lang/kit/Person';

export const KID: Look = {skin: '#f6d2b2', hair: 'wild', hairColor: '#ff8a1f', eye: '#3c6e2f', top: '#6aa84f', topStyle: 'leaf', pants: '#8a5a33', legs: 'shorts', shoes: '#f6d2b2', acc: ['tigerpaint', 'smudge']};
export const TODDLER: Look = {...KID, top: '#ffd6e8', topStyle: 'tee', pants: '#ffd6e8', acc: ['smudge', 'blush'], headScale: 1.32};
export const KID_HOME: Look = {...KID, top: '#ff4d3a', topStyle: 'tee', pants: '#1f7f8c', acc: ['tigerpaint']};
export const KID_SCHOOL: Look = {...KID, top: '#ffd23f', topStyle: 'tee', pants: '#2f4a8c', shoes: '#f7f7f7', acc: []};
export const RANGER: Look = {skin: '#f6d2b2', hair: 'cap', accColor: '#5a6a3a', hairColor: '#ff8a1f', eye: '#3c6e2f', top: '#8a8a5a', topStyle: 'shirt', top2: '#b0ae80', pants: '#5a5a3a', shoes: '#4a3a2a', acc: ['smudge']};
export const RES_F: Look = {skin: '#c98b5e', hair: 'ponytail', hairColor: '#1b1110', eye: '#3b2314', top: '#c9b88a', topStyle: 'shirt', top2: '#e8dcb8', pants: '#6a6a4a', shoes: '#4a3a2a', acc: ['lashes', 'glasses']};
export const RES_M: Look = {skin: '#a8714a', hair: 'cap', accColor: '#6a7a42', hairColor: '#111', eye: '#3b2314', top: '#7a8a4a', topStyle: 'jacket', top2: '#e8dcb8', pants: '#4a4a3a', shoes: '#3a2a20', acc: ['mustache']};
export const RES_B: Look = {skin: '#f1c7a3', hair: 'bob', hairColor: '#c9732a', eye: '#2d6e8c', top: '#e8dcb8', topStyle: 'shirt', top2: '#ffffff', pants: '#5a5a3a', shoes: '#3a2a20', acc: ['lashes']};
export const MOM_V: Look = {skin: '#c98b5e', hair: 'braid', hairColor: '#1b1110', eye: '#3b2314', top: '#e63946', topStyle: 'dress', pants: '#e63946', legs: 'skirt', shoes: '#c98b5e', acc: ['shawl', 'earring', 'lashes'], accColor: '#ffb627'};
export const DAD_V: Look = {skin: '#b97a50', hair: 'short', hairColor: '#1b1110', eye: '#3b2314', top: '#f4f1ea', topStyle: 'shirt', top2: '#ffffff', pants: '#3a3f58', shoes: '#4a3a2a', acc: ['mustache']};
export const VILLAGER_A: Look = {skin: '#a8714a', hair: 'short', hairColor: '#1b1110', top: '#3ec1a5', topStyle: 'shirt', pants: '#f4f1ea', shoes: '#4a3a2a', acc: []};
export const VILLAGER_B: Look = {skin: '#c98b5e', hair: 'bun', hairColor: '#1b1110', top: '#9b5de5', topStyle: 'dress', pants: '#9b5de5', legs: 'skirt', shoes: '#4a3a2a', acc: ['lashes', 'earring']};
export const PE_TEACHER: Look = {skin: '#ffe0c8', hair: 'short', hairColor: '#3b2a20', top: '#2f6fe0', topStyle: 'jacket', top2: '#ffffff', pants: '#2f6fe0', shoes: '#f4f4f4', acc: ['mustache']};
export const CLASSMATE: Look = {skin: '#7b4a2e', hair: 'curly', hairColor: '#1b1110', top: '#ffb627', topStyle: 'tee', pants: '#3a3a6a', shoes: '#e63946', acc: []};

/** Low hunting crouch. */
export const CROUCH: Pose = {lean: 22, armB: [55, 25], armF: [70, 25], legB: [70, 150], legF: [80, 150], bob: 72, tilt: 4};
/** On all fours (toddler crawl). */
export const CRAWL = (t: number): Pose => ({lean: 72, armB: [40 + Math.sin(t * 6.28) * 14, 10], armF: [40 - Math.sin(t * 6.28) * 14, 10], legB: [96, 100 + Math.sin(t * 6.28) * 10], legF: [96, 100 - Math.sin(t * 6.28) * 10], bob: 70, tilt: -30});
export const ARMS_UP: Pose = {...STAND, armB: [160, 10], armF: [165, 10]};
