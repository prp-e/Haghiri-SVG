// Nectar • Generate a Haghiri-SVG scene using only geometry and a seeded PRNG.
import {writeFileSync} from 'node:fs'
const {sin,cos,PI,exp}=Math, tau=2*PI
let seed=88189
