import React, { useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { C, F } from '../theme';
import { Btn, Muted } from '../ui';

// Cámara dentro de la app: siempre abre con la trasera, apuntando al plato.
// (La cámara del sistema en Android ignora esa preferencia, por eso se hace aquí.)
export default function CamaraPlato({ onFoto, onCerrar }) {
  const [permiso, pedirPermiso] = useCameraPermissions();
  const [lado, setLado] = useState('back');
  const [tomando, setTomando] = useState(false);
  const ref = useRef(null);

  if (!permiso) return <View style={s.negro} />;

  if (!permiso.granted)
    return (
      <View style={[s.negro, { justifyContent: 'center', padding: 26 }]}>
        <Text style={s.texto}>Necesito permiso para usar la cámara y poder ver tu plato.</Text>
        <Btn big label="Dar permiso" onPress={pedirPermiso} style={{ marginTop: 16 }} />
        <Btn kind="ghost" label="Mejor no" onPress={onCerrar} style={{ marginTop: 8 }} />
      </View>
    );

  const disparar = async () => {
    if (tomando || !ref.current) return;
    setTomando(true);
    try {
      const foto = await ref.current.takePictureAsync({ quality: 0.5, base64: true, skipProcessing: Platform.OS === 'android' });
      if (foto?.base64) onFoto(foto);
      else onCerrar();
    } catch (e) {
      onCerrar();
    }
    setTomando(false);
  };

  return (
    <View style={s.negro}>
      <CameraView ref={ref} style={{ flex: 1 }} facing={lado} />
      <View style={s.marco} pointerEvents="none">
        <View style={s.guia} />
      </View>
      <View style={s.arriba}>
        <Text style={s.ayuda}>Encuadra tu plato dentro del marco</Text>
      </View>
      <View style={s.abajo}>
        <Pressable onPress={onCerrar} style={s.lateral}>
          <Text style={s.chico}>Cancelar</Text>
        </Pressable>
        <Pressable onPress={disparar} style={[s.boton, tomando && { opacity: 0.5 }]}>
          <View style={s.botonDentro} />
        </Pressable>
        <Pressable onPress={() => setLado(lado === 'back' ? 'front' : 'back')} style={s.lateral}>
          <Text style={s.chico}>🔄</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  negro: { ...StyleSheet.absoluteFillObject, backgroundColor: '#000', zIndex: 99 },
  texto: { fontFamily: F.body, color: '#fff', fontSize: 16, textAlign: 'center' },
  marco: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  guia: { width: '78%', aspectRatio: 1, borderRadius: 28, borderWidth: 3, borderColor: 'rgba(255,255,255,0.75)' },
  arriba: { position: 'absolute', top: 56, left: 0, right: 0, alignItems: 'center' },
  ayuda: { fontFamily: F.bodyBold, color: '#fff', fontSize: 15, backgroundColor: 'rgba(0,0,0,0.35)', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 14 },
  abajo: { position: 'absolute', bottom: 42, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
  lateral: { padding: 14, minWidth: 92, alignItems: 'center' },
  chico: { fontFamily: F.bodyBold, color: '#fff', fontSize: 16 },
  boton: { width: 78, height: 78, borderRadius: 39, borderWidth: 4, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  botonDentro: { width: 58, height: 58, borderRadius: 29, backgroundColor: '#fff' },
});
