"use client";

import { useEffect, useRef } from "react";

type Props = { images: string[] };

// Kartu foto 3D yang melayang. Kartu menyala/terangkat saat disentuh kursor dan kamera mengikuti pointer.
// Memakai Three.js hanya di browser (dimuat saat komponen tampil). Mengikuti pengaturan "kurangi gerakan".
export default function FloatingCards({ images }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || images.length === 0) return;

    let disposed = false;
    let frame = 0;
    let cleanup: (() => void) | null = null;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    (async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let THREE: any;
      try {
        const pkg = "three";
        THREE = await import(pkg);
      } catch {
        return;
      }
      if (disposed) return;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let renderer: any;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch {
        // WebGL tidak tersedia di perangkat/browser ini: tampilkan pesan, grid foto tetap berfungsi.
        host.classList.add("is-fallback");
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
      camera.position.set(0, 0, 11);

      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin("anonymous");

      const cardCount = Math.min(images.length, 8);
      const frameGeo = new THREE.PlaneGeometry(2.6, 1.9);
      const shadowGeo = new THREE.PlaneGeometry(2.6, 1.9);
      const photoGeo = new THREE.PlaneGeometry(2.36, 1.66);
      const frameMat = new THREE.MeshBasicMaterial({ color: 0x120f0e });
      const shadowMat = new THREE.MeshBasicMaterial({ color: 0x770403 });

      type Card = {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        group: any;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        photo: any;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        base: any;
        phase: number;
      };
      const cards: Card[] = [];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const cardMeshes: any[] = [];
      const owner = new Map<number, number>();

      // Susunan melingkar sedikit berlapis supaya terasa melayang di ruang
      for (let i = 0; i < cardCount; i++) {
        const angle = (i / cardCount) * Math.PI * 2;
        const ring = i % 2 === 0 ? 3.1 : 4.4;
        const base = new THREE.Vector3(Math.cos(angle) * ring * 1.25, Math.sin(angle) * 1.1 * (i % 2 ? -1 : 1), Math.sin(angle) * ring * 0.45);

        const group = new THREE.Group();
        const shadow = new THREE.Mesh(shadowGeo, shadowMat);
        shadow.position.set(0.1, -0.1, -0.03);
        const frame = new THREE.Mesh(frameGeo, frameMat);
        const photo = new THREE.Mesh(photoGeo, new THREE.MeshBasicMaterial({ color: 0x3a3634 }));
        photo.position.z = 0.02;
        group.add(shadow, frame, photo);
        group.position.copy(base);
        scene.add(group);

        loader.load(
          images[i],
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (tex: any) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            photo.material.dispose();
            photo.material = new THREE.MeshBasicMaterial({ map: tex });
          },
          undefined,
          () => {
            // foto gagal dimuat: kartu tetap tampil dengan warna abu-abu
          }
        );

        cards.push({ group, photo, base, phase: i * 0.9 });
        for (const m of [frame, photo]) {
          cardMeshes.push(m);
          owner.set(m.id, i);
        }
      }

      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2(0, 0);
      const pointerTarget = new THREE.Vector2(0, 0);
      let hovered = -1;

      const resize = () => {
        const w = host.clientWidth || 300;
        const h = host.clientHeight || 420;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // Layar sempit: kamera dijauhkan supaya semua kartu tetap masuk frame.
        camera.position.z = w / h < 1.3 ? 16 : 11;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(host);

      const onMove = (e: PointerEvent) => {
        const r = host.getBoundingClientRect();
        pointerTarget.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      };
      const onLeave = () => pointerTarget.set(0, 0);
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerleave", onLeave);

      const clock = new THREE.Clock();
      const scale = new THREE.Vector3();

      const render = () => {
        const t = clock.getElapsedTime();
        pointer.lerp(pointerTarget, 0.08);

        raycaster.setFromCamera(pointer, camera);
        const hit = reduceMotion ? [] : raycaster.intersectObjects(cardMeshes, false);
        hovered = hit.length ? (owner.get(hit[0].object.id) ?? -1) : -1;

        cards.forEach((c, i) => {
          const isHover = i === hovered;
          const bob = reduceMotion ? 0 : Math.sin(t * 0.8 + c.phase) * 0.16;
          const targetZ = c.base.z + (isHover ? 1.1 : 0);
          c.group.position.set(c.base.x, c.base.y + bob, targetZ);
          const s = isHover ? 1.16 : 1;
          scale.set(s, s, s);
          c.group.scale.lerp(scale, 0.14);
          const tiltY = isHover ? pointer.x * 0.5 : pointer.x * 0.22;
          const tiltX = isHover ? -pointer.y * 0.4 : -pointer.y * 0.16;
          c.group.rotation.y += (tiltY - c.group.rotation.y) * 0.1;
          c.group.rotation.x += (tiltX - c.group.rotation.x) * 0.1;
          c.group.rotation.z = reduceMotion ? 0 : Math.sin(t * 0.5 + c.phase) * 0.04;
        });

        camera.position.x += (pointer.x * 1.2 - camera.position.x) * 0.04;
        camera.position.y += (pointer.y * 0.6 - camera.position.y) * 0.04;
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
        if (!reduceMotion) frame = requestAnimationFrame(render);
      };
      render();

      cleanup = () => {
        cancelAnimationFrame(frame);
        ro.disconnect();
        host.removeEventListener("pointermove", onMove);
        host.removeEventListener("pointerleave", onLeave);
        cardMeshes.forEach((m) => m.material instanceof THREE.Material && m.material.dispose());
        shadowMat.dispose();
        frameMat.dispose();
        frameGeo.dispose();
        shadowGeo.dispose();
        photoGeo.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
      };
    })();

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [images]);

  return <div ref={hostRef} className="floating-host" aria-label="Galeri kartu 3D, arahkan kursor untuk melihat" role="img" />;
}
