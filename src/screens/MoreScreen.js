import React from 'react';
import { View, Text, Linking } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { LOGO_PATHS } from '../components/logoPath';
import { useApp } from '../store';
import { avisoDePrueba } from '../notifications';
import * as Updates from 'expo-updates';
import { C, F } from '../theme';
import { Screen, Btn, Card, CardH, Muted, ListRow } from '../ui';

const Fila = ({ onPress, children, color }) => (
  <ListRow onPress={onPress}>
    <Text style={{ flex: 1, fontFamily: F.displaySemi, fontSize: 15, color: color || C.ink }}>{children}</Text>
    <Text style={{ fontFamily: F.display, fontSize: 18, color: '#c7cad6' }}>›</Text>
  </ListRow>
);

// Ajustes
export default function MoreScreen() {
  const a = useApp();
  const { avisos, petName } = a;
  const tocarAvisos = async () => {
    if (avisos === 'activados') {
      await avisoDePrueba(petName);
      a.showToast('Te llega un aviso de prueba en 5 segundos 🔔');
    } else if (avisos === 'bloqueados') {
      const est = await a.activarAvisos();
      if (est !== 'activados') Linking.openSettings();
    } else a.activarAvisos();
  };
  // Para saber siempre qué versión está corriendo y poder forzar la descarga
  const fecha = Updates.createdAt ? new Date(Updates.createdAt) : null;
  const versionTxt =
    'Versión 1.0.0 · ' +
    (Updates.isEmbeddedLaunch || !fecha
      ? 'sin actualizar (la del APK)'
      : 'actualizada el ' + fecha.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }) + ' a las ' + fecha.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }));
  const buscarActualizacion = async () => {
    try {
      a.showToast('Buscando actualización…');
      const r = await Updates.checkForUpdateAsync();
      if (!r.isAvailable) return a.showToast('Ya tienes la última versión ✓');
      a.showToast('Descargando…');
      await Updates.fetchUpdateAsync();
      await Updates.reloadAsync();
    } catch (e) {
      a.showToast('No se pudo: ' + (e?.message || 'error'));
    }
  };

  return (
    <Screen title="Ajustes" back={() => a.setScreen('home')} contentStyle={{ paddingBottom: 100 }}>
      <Card colors={['#FFF6DC', '#FFEFF4']}>
        <CardH>👑 AxoloFit Premium</CardH>
        <Muted sm>IA por foto ilimitada · recetas infinitas · skins y especies raras · informes avanzados · minijuegos exclusivos.</Muted>
        <Btn label="Ver planes" onPress={() => a.setOverlay('paywall')} style={{ marginTop: 10 }} />
      </Card>
      <Fila onPress={buscarActualizacion}>🔄 Buscar actualización</Fila>
      <Muted sm style={{ textAlign: 'center', marginTop: -4, marginBottom: 8 }}>{versionTxt}</Muted>
      <Fila onPress={() => a.setScreen('stats')}>⚖️ Actualizar mi peso</Fila>
      <Fila onPress={() => a.setOverlay('prefs')}>🥗 Preferencias y alergias</Fila>
      <Fila onPress={tocarAvisos}>
        🔔 {avisos === 'activados' ? 'Avisos activados ✓ · toca para probar' : avisos === 'bloqueados' ? 'Avisos bloqueados (actívalos en ajustes del teléfono)' : 'Activar avisos de ' + petName}
      </Fila>
      <Fila onPress={() => a.setOverlay('privacy')}>🛡️ Aviso de privacidad</Fila>
      <Fila onPress={() => a.showToast('Línea de la Vida (SSA): 800 911 2000 · 24/7')}>💗 Apoyo y bienestar</Fila>
      <Fila onPress={() => a.setOverlay('rename')}>✏️ Cambiar el nombre de {petName}</Fila>
      <Fila onPress={() => a.setPhase('onboarding')}>📝 Rehacer mi perfil</Fila>
      <Fila onPress={a.cerrarSesion} color="#c0392b">🚪 Cerrar sesión</Fila>
      <Fila onPress={() => a.setOverlay('borrarCuenta')} color="#c0392b">🗑️ Eliminar mi cuenta y mis datos</Fila>
      <View style={{ alignItems: 'center', marginTop: 18 }}>
        <Svg viewBox="230 40 220 190" width={34} height={29}>
          <Path d={LOGO_PATHS[0]} fill="#2A2D43" />
          <Circle cx={303.1} cy={160.9} r={12.5} fill="#fff" />
          <Circle cx={376.1} cy={161.7} r={12.5} fill="#fff" />
        </Svg>
        <Text style={{ fontFamily: F.body, fontSize: 13, color: C.muted, marginTop: 4 }}>
          Ricky <Text style={{ fontFamily: F.bodyBold }}>Rabbit</Text>
        </Text>
        <Text style={{ fontFamily: F.body, fontSize: 11.5, color: C.muted }}>Dev Studio</Text>
        <Muted sm style={{ textAlign: 'center', marginTop: 8 }}>AxoloFit es un producto de Ricky Rabbit Dev Studio.</Muted>
        <Muted sm style={{ textAlign: 'center', marginTop: 6, fontSize: 11.5, opacity: 0.8 }}>Herramienta de seguimiento y educación nutricional. No sustituye la atención de un profesional de la salud.</Muted>
      </View>
    </Screen>
  );
}
