import{aF as e}from"./fabrique-DWC9Q6fq.js";const o="fogVertexDeclaration",a=`#ifdef FOG
varying vec3 vFogDistance;
#endif
`;e.IncludesShadersStore[o]||(e.IncludesShadersStore[o]=a);const n={name:o,shader:a},r="fogVertex",s=`#ifdef FOG
vFogDistance=(view*worldPos).xyz;
#endif
`;e.IncludesShadersStore[r]||(e.IncludesShadersStore[r]=s);const d={name:r,shader:s};export{d as a,n as f};
