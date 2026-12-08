"use client";

import { useEffect, useRef } from "react";

export function HeroScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;

    if (!mount) {
      return;
    }

    let disposed = false;
    let frameId = 0;
    let cleanup = () => {};

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    import("three")
      .then((THREE) => {
        if (disposed) {
          return;
        }

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
        camera.position.set(0, 0, 10.5);

        const renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setClearColor(0x000000, 0);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.2;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.domElement.style.display = "block";
        mount.appendChild(renderer.domElement);

        const envCanvas = document.createElement("canvas");
        envCanvas.width = 512;
        envCanvas.height = 512;
        const ctx = envCanvas.getContext("2d");

        if (ctx) {
          const base = ctx.createLinearGradient(0, 0, 0, 512);
          base.addColorStop(0, "#020617");
          base.addColorStop(0.45, "#0b1224");
          base.addColorStop(1, "#030712");
          ctx.fillStyle = base;
          ctx.fillRect(0, 0, 512, 512);

          const glow = (
            x: number,
            y: number,
            radius: number,
            color: string,
          ) => {
            const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
            gradient.addColorStop(0, color);
            gradient.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, 512, 512);
          };

          glow(120, 160, 200, "rgba(52,211,153,0.9)");
          glow(400, 120, 190, "rgba(99,102,241,0.85)");
          glow(260, 430, 220, "rgba(246,199,106,0.55)");
        }

        const envTexture = new THREE.CanvasTexture(envCanvas);
        envTexture.mapping = THREE.EquirectangularReflectionMapping;
        envTexture.colorSpace = THREE.SRGBColorSpace;
        const pmremGenerator = new THREE.PMREMGenerator(renderer);
        const environmentTarget =
          pmremGenerator.fromEquirectangular(envTexture);
        scene.environment = environmentTarget.texture;
        scene.environmentIntensity = 1.1;
        pmremGenerator.dispose();
        envTexture.dispose();

        const world = new THREE.Group();
        world.scale.setScalar(0.88);
        world.position.z = -1.4;
        scene.add(world);

        const knotGeometry = new THREE.TorusKnotGeometry(
          1.55,
          0.32,
          240,
          40,
          2,
          3,
        );
        const knotMaterial = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color("#0f3d3a"),
          metalness: 0.92,
          roughness: 0.2,
          clearcoat: 1,
          clearcoatRoughness: 0.18,
          emissive: new THREE.Color("#0f766e"),
          emissiveIntensity: 0.14,
          envMapIntensity: 1.2,
        });
        const knot = new THREE.Mesh(knotGeometry, knotMaterial);
        world.add(knot);

        const wireGeometry = new THREE.TorusKnotGeometry(
          1.56,
          0.34,
          160,
          24,
          2,
          3,
        );
        const wireMaterial = new THREE.MeshBasicMaterial({
          color: new THREE.Color("#67e8f9"),
          wireframe: true,
          transparent: true,
          opacity: 0.045,
        });
        const wire = new THREE.Mesh(wireGeometry, wireMaterial);
        world.add(wire);

        const coinGeometry = new THREE.CylinderGeometry(0.33, 0.33, 0.075, 48);
        const coinMaterial = new THREE.MeshStandardMaterial({
          color: new THREE.Color("#ffd37a"),
          metalness: 1,
          roughness: 0.2,
          emissive: new THREE.Color("#a16207"),
          emissiveIntensity: 0.18,
          envMapIntensity: 1.6,
        });
        const coins = new THREE.Group();
        const coinData: { baseY: number; speed: number; phase: number }[] = [];
        const coinCount = 16;

        for (let index = 0; index < coinCount; index += 1) {
          const coin = new THREE.Mesh(coinGeometry, coinMaterial);
          const angle = (index / coinCount) * Math.PI * 2;
          const radius = 3.2 + Math.random() * 2.2;
          const baseY = (Math.random() - 0.5) * 3.6;

          coin.position.set(
            Math.cos(angle) * radius,
            baseY,
            Math.sin(angle) * radius * 0.5 - 1.4,
          );
          coin.rotation.set(
            Math.PI / 2 + (Math.random() - 0.5) * 0.9,
            Math.random() * Math.PI,
            Math.random() * Math.PI,
          );

          coinData.push({
            baseY,
            speed: 0.35 + Math.random() * 0.5,
            phase: Math.random() * Math.PI * 2,
          });
          coins.add(coin);
        }

        world.add(coins);

        const rings: InstanceType<typeof THREE.Mesh>[] = [];

        for (let index = 0; index < 3; index += 1) {
          const ringGeometry = new THREE.TorusGeometry(
            2.5 + index * 0.62,
            0.006,
            8,
            180,
          );
          const ringMaterial = new THREE.MeshBasicMaterial({
            color: new THREE.Color(index === 1 ? "#34d399" : "#818cf8"),
            transparent: true,
            opacity: 0.22 - index * 0.05,
          });
          const ring = new THREE.Mesh(ringGeometry, ringMaterial);
          ring.rotation.set(
            Math.PI / 2 + index * 0.35,
            index * 0.4,
            index * 0.2,
          );
          rings.push(ring);
          world.add(ring);
        }

        const particleCount = 700;
        const positions = new Float32Array(particleCount * 3);

        for (let index = 0; index < particleCount; index += 1) {
          const radius = 3 + Math.random() * 6;
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);

          positions[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
          positions[index * 3 + 1] = radius * Math.cos(phi) * 0.6;
          positions[index * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
        }

        const particleGeometry = new THREE.BufferGeometry();
        particleGeometry.setAttribute(
          "position",
          new THREE.BufferAttribute(positions, 3),
        );
        const particleMaterial = new THREE.PointsMaterial({
          color: new THREE.Color("#a5b4fc"),
          size: 0.026,
          transparent: true,
          opacity: 0.7,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        const particles = new THREE.Points(particleGeometry, particleMaterial);
        world.add(particles);

        scene.add(new THREE.AmbientLight(0xffffff, 0.35));

        const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
        keyLight.position.set(6, 7, 6);
        scene.add(keyLight);

        const emeraldLight = new THREE.PointLight(0x34d399, 80, 26);
        emeraldLight.position.set(-6, -3, 6);
        scene.add(emeraldLight);

        const indigoLight = new THREE.PointLight(0x6366f1, 90, 28);
        indigoLight.position.set(6, 4, -3);
        scene.add(indigoLight);

        const roseLight = new THREE.PointLight(0xfb7185, 45, 22);
        roseLight.position.set(0, 5, 4);
        scene.add(roseLight);

        const pointer = { x: 0, y: 0 };
        const target = { x: 0, y: 0 };

        const handlePointerMove = (event: PointerEvent) => {
          target.x = (event.clientX / window.innerWidth - 0.5) * 2;
          target.y = (event.clientY / window.innerHeight - 0.5) * 2;
        };

        window.addEventListener("pointermove", handlePointerMove, {
          passive: true,
        });

        let scrollProgress = 0;

        const handleScroll = () => {
          scrollProgress = Math.min(
            window.scrollY / Math.max(window.innerHeight, 1),
            2,
          );
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        handleScroll();

        const resize = () => {
          const width = Math.max(mount.clientWidth, 1);
          const height = Math.max(mount.clientHeight, 1);
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
        };

        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(mount);
        resize();

        const clock = new THREE.Timer();

        const animate = () => {
          if (disposed) {
            return;
          }

          frameId = requestAnimationFrame(animate);
          const elapsed = clock.getElapsed();

          pointer.x += (target.x - pointer.x) * 0.045;
          pointer.y += (target.y - pointer.y) * 0.045;

          if (!reduceMotion) {
            world.rotation.y =
              elapsed * 0.06 + scrollProgress * 0.45 + pointer.x * 0.22;
            world.rotation.x = pointer.y * 0.14 + scrollProgress * 0.12;
            knot.rotation.x = elapsed * 0.14;
            knot.rotation.y = elapsed * 0.2;
            wire.rotation.x = -elapsed * 0.1;
            wire.rotation.y = -elapsed * 0.16;

            coins.children.forEach((coin, index) => {
              const data = coinData[index];
              coin.position.y =
                data.baseY + Math.sin(elapsed * data.speed + data.phase) * 0.28;
              coin.rotation.z += 0.0045;
              coin.rotation.x += 0.002;
            });

            rings.forEach((ring, index) => {
              ring.rotation.z = elapsed * (0.06 + index * 0.02);
              ring.rotation.y += 0.0015;
            });

            particles.rotation.y = elapsed * 0.02;
            particles.rotation.x = pointer.y * 0.05;

            const clampedScroll = Math.min(scrollProgress, 1);
            camera.position.z = 10.5 - clampedScroll * 1.2;
            camera.position.y = clampedScroll * 0.3;
            camera.lookAt(0, 0, 0);
          }

          renderer.render(scene, camera);
        };

        animate();

        cleanup = () => {
          cancelAnimationFrame(frameId);
          resizeObserver.disconnect();
          window.removeEventListener("pointermove", handlePointerMove);
          window.removeEventListener("scroll", handleScroll);
          scene.traverse((object) => {
            if (
              object instanceof THREE.Mesh ||
              object instanceof THREE.Points
            ) {
              object.geometry.dispose();
              const material = object.material;

              if (Array.isArray(material)) {
                material.forEach((entry) => entry.dispose());
              } else {
                material.dispose();
              }
            }
          });
          renderer.dispose();
          renderer.domElement.remove();
        };
      })
      .catch((error) => {
        console.error("Failed to initialise the hero scene", error);
      });

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      cleanup();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
    />
  );
}
