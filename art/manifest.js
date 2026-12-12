// The ordered layer stack, bottom to top. The viewer and the exporter both
// read this list, so they always agree on the order.
import ground from './layers/ground.js';
import cityBlocks from './layers/city-blocks.js';
import cityLife from './layers/city-life.js';
import plaza from './layers/plaza.js';
import logo from './layers/logo.js';
import sourceLife from './layers/source-life.js';
import smog from './layers/smog.js';
import details from './layers/details.js';
import legend, { legendGround } from './layers/legend.js';

export const layers = [ground, cityBlocks, cityLife, plaza, logo, sourceLife, legendGround, smog, details, legend];
