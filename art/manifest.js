// The ordered layer stack, bottom to top. The viewer and the exporter both
// read this list, so they always agree on the order.
import ground from './layers/ground.js';
import cityBlocks from './layers/city-blocks.js';
import cityLife from './layers/city-life.js';
import moat from './layers/moat.js';
import wall from './layers/wall.js';
import farmGrounds from './layers/farm-grounds.js';
import fields from './layers/fields.js';
import farmLife from './layers/farm-life.js';
import details from './layers/details.js';
import legend from './layers/legend.js';

export const layers = [ground, cityBlocks, cityLife, moat, wall, farmGrounds, fields, farmLife, details, legend];
