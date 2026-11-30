import React, { useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet, Platform, Modal, Image, StatusBar } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { F } from '../theme';
import { Btn } from '../ui';

// Cámara dentro de la app, a pantalla completa (en su propia ventana, para que la imagen
// en vivo se vea siempre). Abre con la trasera; después de disparar enseña la foto para
// confirmarla o repetirla.
export default function CamaraPlato({ onFoto, onCerrar }) {
  const [permiso, pedirPermiso] = useCameraPermissions();
  const [lado, setLado] = useState('back');
  const [tomando, setTomando] = useState(false);
  const [foto, setFoto] = useState(null);
  const ref = useRef(null);

  const disparar = async () => {
    if (tomando || !ref.current) return;
    setTomando(true);
    try {
      const f = await ref.current.takePictureAsync({ quality: 0.5, base64: true, skipProcessing: Platform.OS === 'android' });
      if (f?.base64) setFoto(f);
    } catch (e) {
      onCerrar();
    }
    setTomando(false);
  };

  let contenido;
  if (!permiso) contenido = <View style={s.negro} />;
  else if (!permiso.granted)
    contenido = (
      <View style={[s.negro, { justifyContent: 'center', padding: 26 }]}>
        <Text style={s.texto}>Necesito permiso para usar la cámara y poder ver tu plato.</Text>
        <Btn big label="Dar permiso" onPress={pedirPermiso} style={{ marginTop: 16 }} />
        <Btn kind="ghost" label="Mejor no" onPress={onCerrar} style={{ marginTop: 8 }} />
      </View>
    );
  else if (foto)
    contenido = (
      <View style={s.negro}>
        <Image source={{ uri: foto.uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
        <View style={s.abajo}>
          <Pressable onPress={() => setFoto(null)} style={s.opcion}>
            <Text style={s.chico}>↺ Tomar otra</Text>
          </Pressable>
          <Pressable onPress={() => onFoto(foto)} style={[s.opcion, s.usar]}>
            <Text style={[s.chico, { color: '#3A3550' }]}>✓ Usar esta foto</Text>
          </Pressable>
        </View>
      </View>
    );
  else
    contenido = (
      <View style={s.negro}>
        <CameraView ref={ref} style={StyleSheet.absoluteFill} facing={lado} />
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

  return (
    <Modal visible animationType="fade" statusBarTranslucent onRequestClose={onCerrar}>
      <StatusBar barStyle="light-content" />
      {contenido}
    </Modal>
  );
}

const s = StyleSheet.create({
  negro: { flex: 1, backgroundColor: '#000' },
  texto: { fontFamily: F.body, color: '#fff', fontSize: 16, textAlign: 'center' },
  abajo: { position: 'absolute', bottom: 48, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 12 },
  lateral: { padding: 14, minWidth: 92, alignItems: 'center' },
  chico: { fontFamily: F.bodyBold, color: '#fff', fontSize: 16, textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 4 },
  opcion: { paddingVertical: 14, paddingHorizontal: 20, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.45)' },
  usar: { backgroundColor: '#fff' },
  boton: { width: 78, height: 78, borderRadius: 39, borderWidth: 4, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  botonDentro: { width: 58, height: 58, borderRadius: 29, backgroundColor: '#fff' },
});
