import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, MeshDistortMaterial, Float } from '@react-three/drei';
import * as THREE from 'three';

interface IceCreamProps {
  fillLevel: number;
}

export function IceCream({ fillLevel }: IceCreamProps) {
  const chocolateRef = useRef<THREE.Mesh>(null);
  const sticksRef = useRef<THREE.Group>(null);
  
  // Custom shader for the chocolate fill effect
  const chocolateShader = useMemo(() => ({
    uniforms: {
      uFill: { value: 0 },
      uTime: { value: 0 },
      uColor: { value: new THREE.Color("#1B0B05") }, // Real rich dark chocolate color
      uNutColor: { value: new THREE.Color("#FCD34D") }, // Shimmering golden crystal nut color
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vPosition;
      varying vec3 vNormal;
      void main() {
        vUv = uv;
        vPosition = position;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uFill;
      uniform float uTime;
      uniform vec3 uColor;
      uniform vec3 uNutColor;
      varying vec2 vUv;
      varying vec3 vPosition;
      varying vec3 vNormal;
 
      float random (vec2 st) {
          return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
      }
 
      void main() {
        // Lighting
        vec3 normal = normalize(vNormal);
        vec3 lightDir = normalize(vec3(5.0, 10.0, 5.0));
        float diff = max(dot(normal, lightDir), 0.0);
        
        vec3 viewDir = normalize(vec3(0.0, 0.0, 5.0) - vPosition);
        vec3 reflectDir = reflect(-lightDir, normal);
        
        // Higher specular power for wetter look
        float spec = pow(max(dot(viewDir, reflectDir), 0.0), 64.0);
        
        // Fresnel effect for rim highlight and "wetness"
        float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 4.0);
 
        vec3 ambient = uColor * 0.15;
        vec3 diffuse = uColor * diff;
        vec3 specular = vec3(0.9) * spec; // Brightened specular for glossy dark chocolate
        
        vec3 color = ambient + diffuse + specular;
        
        // Add Fresnel rim highlight
        color = mix(color, vec3(1.0), fresnel * 0.3 * uFill);
        
        // Dripping logic
        float dripFrequency = 12.0;
        float dripPattern = sin(vPosition.x * dripFrequency);
        float dripDepth = smoothstep(0.6, 1.0, uFill) * 0.18;
        float drip = max(0.0, dripPattern) * dripDepth;
 
        // Wave for liquid movement
        float wave = sin(vPosition.x * 6.0 + uTime * 4.0) * 0.02 * uFill;
        
        // Final Threshold
        float threshold = uFill * 2.0 - 1.0;
        
        // Nut texture appearance with crystalline glint
        float nutPattern1 = random(floor(vPosition.xy * 16.0));
        float nutPattern2 = random(floor(vPosition.yz * 16.0));
        float nutPattern3 = random(floor(vPosition.xz * 12.0));
        
        // Render crystal nuts at all fill levels above 10%, with high density
        if (nutPattern1 > 0.78 && uFill > 0.1) {
          float nutIntensity = smoothstep(0.1, 1.0, uFill);
          
          // Beautiful glistening golden/amber crystal almond colors
          vec3 nColor = mix(uNutColor, vec3(1.0, 0.92, 0.75), nutPattern2);
          
          // Edge emboss shading for better 3D definition
          float edge = sin(vPosition.x * 40.0) * sin(vPosition.y * 40.0);
          vec3 nutNormal = normalize(normal + vec3(edge * 0.3));
          float nutDiff = max(dot(nutNormal, lightDir), 0.0);
          
          // Ultra-sharp specular reflection for crystal-like gloss
          float nutSpec = pow(max(dot(viewDir, reflect(-lightDir, nutNormal)), 0.0), 128.0);
          
          // Blend dark chocolate and crystalline nuts
          color = mix(color, nColor * (nutDiff + 0.4) + vec3(1.0) * nutSpec, nutIntensity * 0.95);
          
          // Tiny sparkling crystal glint animation based on uTime and coordinates
          float sparkle = max(0.0, sin(uTime * 6.0 + nutPattern3 * 6.28));
          color += vec3(1.0, 0.95, 0.8) * pow(sparkle, 16.0) * nutIntensity * 0.9;
        }
 
        // Apply visibility
        if (vPosition.y > threshold + wave - drip) {
          discard;
        }
 
        gl_FragColor = vec4(color, 1.0);
      }
    `
  }), []);

  useFrame((state) => {
    if (chocolateRef.current) {
      const material = chocolateRef.current.material as THREE.ShaderMaterial;
      material.uniforms.uFill.value = THREE.MathUtils.lerp(material.uniforms.uFill.value, fillLevel, 0.1);
      material.uniforms.uTime.value = state.clock.getElapsedTime();
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
      <group position={[0, -0.5, 0]}>
        {/* Vanilla Base */}
        <RoundedBox args={[1.2, 2, 0.6]} radius={0.3} smoothness={4}>
          <meshStandardMaterial color="#FFF7E8" roughness={0.3} />
        </RoundedBox>

        {/* Chocolate Coating Layer (Slightly larger) */}
        <RoundedBox args={[1.22, 2.02, 0.62]} radius={0.31} smoothness={4} ref={chocolateRef}>
          <shaderMaterial 
            args={[chocolateShader]} 
            transparent 
            side={THREE.DoubleSide}
          />
        </RoundedBox>

        {/* Wooden Stick */}
        <RoundedBox args={[0.3, 1, 0.1]} radius={0.02} position={[0, -1.4, 0]}>
          <meshStandardMaterial color="#E6B38C" />
        </RoundedBox>
      </group>
    </Float>
  );
}
