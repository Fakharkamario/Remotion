// Cast for "every language". YOU = the series hero (same design as the run-faster pilot).
import type {Look} from './Person';

export const YOU: Look = {skin: '#fff1e0', hair: 'tuft', hairColor: '#ff8a1f', eye: '#5a3a22', top: '#ff4d3a', topStyle: 'hoodie', pants: '#1f7f8c', shoes: '#f7f7f7', shoeAccent: '#5fe04a', acc: ['backpack'], accColor: '#ffc93c'};
export const YOU_PJ: Look = {...YOU, top: '#7fb6ff', topStyle: 'pajamas', pants: '#7fb6ff', acc: []};
export const YOU_HOME: Look = {...YOU, acc: []};
export const TOURIST_M: Look = {skin: '#f2c8a0', hair: 'cap', accColor: '#2fa84f', hairColor: '#3b2a20', eye: '#3c6e2f', top: '#7fd1ff', topStyle: 'shirt', top2: '#ffffff', pants: '#e9d8b4', legs: 'shorts', shoes: '#8a5a3b', acc: ['camera', 'mustache']};
export const TOURIST_F: Look = {skin: '#f7d3b5', hair: 'sunhat', hairColor: '#7a3b1e', accColor: '#f2d27a', eye: '#2d6e8c', top: '#ff7aa8', topStyle: 'dress', pants: '#ff7aa8', legs: 'skirt', shoes: '#f4f1ea', acc: ['shades', 'earring', 'lashes']};
export const PHONEMAN: Look = {skin: '#b97a50', hair: 'short', hairColor: '#1b1110', eye: '#3b2314', top: '#9ad0ff', topStyle: 'pajamas', pants: '#9ad0ff', shoes: '#c94a2a', acc: ['mustache']};
export const TEACHER: Look = {skin: '#ffe0c8', hair: 'bun', hairColor: '#9b4a2a', eye: '#2d6e8c', top: '#2b3a67', topStyle: 'cardigan', top2: '#f4f1ea', pants: '#2b2d40', legs: 'skirt', shoes: '#7a1f2b', acc: ['glasses', 'scarf', 'lashes'], accColor: '#e63946'};
export const LUCIA: Look = {skin: '#e0a578', hair: 'braid', hairColor: '#2b1a12', eye: '#4a2a14', top: '#ffd166', topStyle: 'cardigan', top2: '#ffffff', pants: '#3a4a8c', shoes: '#ff6b6b', acc: ['lashes', 'blush']};
export const KIDA: Look = {skin: '#ffd2b0', hair: 'short', hairColor: '#6b3b1f', top: '#3ec1a5', topStyle: 'hoodie', pants: '#334', shoes: '#fff', acc: []};
export const KIDB: Look = {skin: '#7b4a2e', hair: 'curly', hairColor: '#1b1110', top: '#ffb627', topStyle: 'tee', pants: '#3a3a6a', shoes: '#e63946', acc: []};
export const KIDC: Look = {skin: '#f6d3b5', hair: 'ponytail', hairColor: '#f2c14e', eye: '#2d6e8c', top: '#c77dff', topStyle: 'tee', pants: '#28304a', legs: 'skirt', shoes: '#333', acc: ['lashes']};
export const KIDD: Look = {skin: '#c98b5e', hair: 'spiky', hairColor: '#111', top: '#5b8def', topStyle: 'hoodie', pants: '#222b44', shoes: '#ffcf33', acc: []};
export const WAITER_F: Look = {skin: '#b97a50', hair: 'long', hairColor: '#1b1110', eye: '#3b2314', top: '#fbf7ef', topStyle: 'shirt', pants: '#2b2d40', shoes: '#222', acc: ['vest', 'earring', 'lashes'], accColor: '#7a1f2b'};
export const WAITER_M: Look = {skin: '#a8714a', hair: 'short', hairColor: '#111', eye: '#3b2314', top: '#fbf7ef', topStyle: 'shirt', pants: '#2b2d40', shoes: '#222', acc: ['vest', 'mustache'], accColor: '#7a1f2b'};
export const MOM: Look = {skin: '#ffd9b8', hair: 'bob', hairColor: '#ff8a1f', eye: '#3c6e2f', top: '#5b8def', topStyle: 'shirt', pants: '#2e3560', shoes: '#7a3e2e', acc: ['lashes', 'earring']};
export const DAD: Look = {skin: '#ffd9b8', hair: 'short', hairColor: '#7a3b1e', eye: '#5a3a22', top: '#2fa84f', topStyle: 'shirt', pants: '#3a3f58', shoes: '#3a2a20', acc: ['glasses', 'beard']};
export const BROTHER: Look = {...YOU, hair: 'short', hairColor: '#ff8a1f', top: '#ffd23f', acc: [], headScale: 1.05};
export const SHEPHERD_A: Look = {skin: '#d69a6b', hair: 'shepherd', accColor: '#5b4636', hairColor: '#e8e8e8', top: '#8c6b4a', topStyle: 'coat', top2: '#f4f1ea', pants: '#4a4a5a', shoes: '#3a2a20', acc: ['mustache']};
export const SHEPHERD_B: Look = {skin: '#c98b5e', hair: 'shepherd', accColor: '#2f3a4a', hairColor: '#3b2a20', top: '#a33b2a', topStyle: 'coat', top2: '#f4f1ea', pants: '#3a3a4a', shoes: '#3a2a20', acc: ['beard']};
export const ANA: Look = {skin: '#e9b48e', hair: 'bun', hairColor: '#d9d9e3', eye: '#3b2314', top: '#6a4c93', topStyle: 'dress', pants: '#6a4c93', legs: 'skirt', shoes: '#3a2a20', acc: ['shawl', 'glasses', 'earring'], accColor: '#c0392b'};
export const GRANDKID_A: Look = {skin: '#e0a578', hair: 'ponytail', hairColor: '#2b1a12', eye: '#3b2314', top: '#4cc9f0', topStyle: 'tee', pants: '#3a3a6a', shoes: '#fff', acc: ['lashes']};
export const GRANDKID_B: Look = {skin: '#e0a578', hair: 'short', hairColor: '#2b1a12', eye: '#3b2314', top: '#ff9f1c', topStyle: 'hoodie', pants: '#2b2d40', shoes: '#e63946', acc: []};
export const SCIENTIST_A: Look = {skin: '#ffe0c8', hair: 'bald', hairColor: '#b0b0b0', top: '#f4f6fb', topStyle: 'coat', top2: '#5b8def', pants: '#3a3f58', shoes: '#222', acc: ['glasses', 'mustache', 'tie'], accColor: '#2f6fe0'};
export const SCIENTIST_B: Look = {skin: '#7b4a2e', hair: 'curly', hairColor: '#1b1110', eye: '#3b2314', top: '#f4f6fb', topStyle: 'coat', top2: '#ff6b6b', pants: '#2b2d40', shoes: '#222', acc: ['glasses', 'lashes']};
export const REPORTER: Look = {skin: '#f1c7a3', hair: 'slick', hairColor: '#3b2a20', top: '#3a3f58', topStyle: 'jacket', top2: '#ffffff', pants: '#2a2d40', shoes: '#111', acc: ['tie'], accColor: '#e63946'};
export const CHEF: Look = {skin: '#ffd2b0', hair: 'none', top: '#ffffff', topStyle: 'coat', top2: '#ffffff', pants: '#2b2d40', shoes: '#222', acc: ['mustache'], hairColor: '#3b2a20'};
const CROWD_TOPS = ['#e76f51', '#2a9d8f', '#e9c46a', '#8ab17d', '#9b5de5', '#f15bb5', '#00bbf9', '#457b9d', '#bc6c25', '#606c38'];
const SKINS = ['#ffe0c8', '#f2c8a0', '#e0a578', '#c98b5e', '#a8714a', '#7b4a2e'];
const HAIRS: Look['hair'][] = ['short', 'long', 'curly', 'bob', 'bun', 'ponytail', 'spiky', 'bald', 'slick'];
const HCOL = ['#1b1110', '#3b2a20', '#7a3b1e', '#f2c14e', '#9b4a2a', '#d9d9e3'];
/** deterministic random passer-by */
export const crowdLook = (i: number): Look => {
	const r = (k: number) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;
	return {
		skin: SKINS[Math.floor(r(1) * SKINS.length)], hair: HAIRS[Math.floor(r(2) * HAIRS.length)], hairColor: HCOL[Math.floor(r(3) * HCOL.length)],
		top: CROWD_TOPS[Math.floor(r(4) * CROWD_TOPS.length)], topStyle: (['shirt', 'tee', 'jacket', 'hoodie', 'coat'] as const)[Math.floor(r(5) * 5)], top2: '#f4f1ea',
		pants: ['#2b2d40', '#3a4a8c', '#4a4a5a', '#6b4f3a'][Math.floor(r(6) * 4)], shoes: ['#222', '#7a3e2e', '#f4f4f4'][Math.floor(r(7) * 3)], acc: r(8) > 0.7 ? ['glasses'] : r(8) > 0.5 ? ['lashes'] : [],
	};
};
