#version 450

layout(location = 0) in vec3 fragColor;
layout(location = 1) in vec2 vTexCoord; 
layout(location = 0) out vec4 outColor;

const float FXAA_SPAN_MAX = 8.0;
const float FXAA_REDUCE_MUL = 1.0/8.0;
const float FXAA_REDUCE_MIN = 1.0/128.0;

float luma(vec3 color) {
    return dot(color, vec3(0.299, 0.587, 0.114));
}

void main() {
    vec3 center = fragColor;
    float centerLuma = luma(center);

    vec3 dx = dFdx(center);
    vec3 dy = dFdy(center);

    vec3 leftColor = center - dx;
    vec3 rightColor = center + dx;
    vec3 topColor = center + dy;
    vec3 bottomColor = center - dy;

    float lumaLeft = luma(leftColor);
    float lumaRight = luma(rightColor);
    float lumaTop = luma(topColor);
    float lumaBottom = luma(bottomColor);

    float lumaMin = min(centerLuma, min(lumaTop, min(lumaBottom, min(lumaLeft, lumaRight))));
    float lumaMax = max(centerLuma, max(lumaTop, max(lumaBottom, max(lumaLeft, lumaRight))));
    float lumaRange = lumaMax - lumaMin;

    if (lumaRange < max(FXAA_REDUCE_MIN, lumaMax * FXAA_REDUCE_MUL)) {
        outColor = vec4(center, 1.0);
        return;
    }

    vec3 edgeColor = (leftColor + rightColor + topColor + bottomColor) * 0.25;
    outColor = vec4(mix(center, edgeColor, 0.5), 1.0);
}
