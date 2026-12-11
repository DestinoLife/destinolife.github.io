import{aF as t}from"./fabrique-DWC9Q6fq.js";const e="logDepthVertex",o=`#ifdef LOGARITHMICDEPTH
vFragmentDepth=1.0+gl_Position.w;gl_Position.z=log2(max(0.000001,vFragmentDepth))*logarithmicDepthConstant;
#endif
`;t.IncludesShadersStore[e]||(t.IncludesShadersStore[e]=o);const a={name:e,shader:o};export{a as l};
