import React from 'react';
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

export const colors = {
  surface: '#fff', paper: '#f1f0ea', ink: '#172d25', green: '#235b47', muted: '#53685e',
  soft: '#f1f5f0', line: '#dce6dc', accent: '#d6eadc', clay: '#a3472e', claySoft: '#fbeae0',
};

export function useContentInset() {
  const { width } = useWindowDimensions();
  return Math.min(20, Math.max(14, width * 0.046));
}

export function Heading({ children, level = 2, style, ref }) {
  return (
    <Text
      ref={ref}
      accessibilityRole="header"
      aria-level={level}
      tabIndex={Platform.OS === 'web' ? -1 : undefined}
      style={[styles.heading, level === 1 && styles.title, style]}
    >
      {children}
    </Text>
  );
}

export function Muted({ children, style, ...props }) {
  return <Text {...props} style={[styles.muted, style]}>{children}</Text>;
}

export function Button({ label, onPress, variant = 'secondary', accessibilityLabel, disabled, style, textStyle, selected, ...props }) {
  const primary = variant === 'primary' || selected;
  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled, selected }}
      aria-pressed={selected}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, styles[variant], primary && styles.primary, disabled && styles.disabled, style]}
    >
      <Text style={[styles.buttonText, primary && styles.primaryText, textStyle]}>{label}</Text>
    </Pressable>
  );
}

const paths = {
  home: 'm3 10 9-8 9 8v11H3z',
  heart: 'M20.8 5.8a5.2 5.2 0 0 0-7.4 0L12 7.2l-1.4-1.4a5.2 5.2 0 0 0-7.4 7.4l1.4 1.4L12 22l7.4-7.4 1.4-1.4a5.2 5.2 0 0 0 0-7.4z',
  search: 'm16 16 4 4',
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'm6 6 12 12M18 6 6 18',
  back: 'M21 12H3m8-8-8 8 8 8',
  next: 'm9 5 7 7-7 7',
  up: 'm6 15 6-6 6 6',
  down: 'm6 9 6 6 6-6',
};

export function Icon({ name, color = colors.green, size = 22, filled = false, strokeWidth = 1.8 }) {
  const stroke = { stroke: color, strokeWidth, strokeLinecap: 'round', strokeLinejoin: 'round' };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false} aria-hidden>
      {name === 'search' && <Circle cx={10.5} cy={10.5} r={6.5} fill="none" {...stroke} />}
      <Path d={paths[name]} fill={filled ? color : 'none'} {...stroke} />
    </Svg>
  );
}

export function Heart({ deal, saved, onPress, disabled, style }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${deal.name} 찜${saved ? ' 해제' : '하기'}`}
      accessibilityState={{ disabled, selected: saved }}
      aria-pressed={saved}
      disabled={disabled}
      onPress={onPress}
      style={[styles.heart, disabled && styles.disabled, style]}
    >
      <Icon name="heart" filled={saved} />
    </Pressable>
  );
}

export function Status({ schedule, compact = false }) {
  const closing = schedule.state === 'today-close';
  return (
    <Text style={[styles.status, compact && styles.compactStatus, closing && styles.closingStatus]}>
      {schedule.label}
    </Text>
  );
}

const styles = StyleSheet.create({
  heading: { color: colors.ink, fontSize: 19, fontWeight: '700', letterSpacing: -0.4 },
  title: { marginBottom: 6, fontSize: 30, lineHeight: 36, letterSpacing: -1 },
  muted: { color: colors.muted, fontSize: 14 },
  button: { minHeight: 44, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  primary: { backgroundColor: colors.green, borderWidth: 1, borderColor: colors.green },
  secondary: { backgroundColor: colors.soft, borderWidth: 1, borderColor: colors.line },
  outline: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  text: { backgroundColor: 'transparent' },
  buttonText: { color: colors.green, fontSize: 14, fontWeight: '700', textAlign: 'center' },
  primaryText: { color: colors.surface },
  disabled: { opacity: 0.65 },
  heart: { width: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  status: {
    alignSelf: 'flex-start', flexShrink: 0, borderRadius: 999, backgroundColor: '#e6efe8',
    color: colors.green, fontSize: 12, fontWeight: '700', paddingVertical: 5, paddingHorizontal: 10, overflow: 'hidden',
  },
  compactStatus: { fontSize: 11, lineHeight: 14, paddingVertical: 1, paddingHorizontal: 6 },
  closingStatus: { color: colors.clay, backgroundColor: colors.claySoft },
});
