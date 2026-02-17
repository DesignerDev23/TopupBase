import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { theme } from '@/constants/theme';

const { fontFamily, fontFamilyMedium, fontFamilySemiBold, fontFamilyBold } = theme.typography;

type Variant =
  | 'hero'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'body'
  | 'bodySmall'
  | 'caption'
  | 'label'
  | 'button'
  | 'overline';

interface TypographyProps extends TextProps {
  variant?: Variant;
  weight?: 'regular' | 'medium' | 'semiBold' | 'bold';
  color?: string;
  align?: 'left' | 'center' | 'right';
}

const defaultWeight: Record<Variant, 'regular' | 'medium' | 'semiBold' | 'bold'> = {
  hero: 'bold',
  h1: 'bold',
  h2: 'semiBold',
  h3: 'semiBold',
  body: 'regular',
  bodySmall: 'regular',
  caption: 'regular',
  label: 'semiBold',
  button: 'bold',
  overline: 'semiBold',
};

export function Typography({
  variant = 'body',
  weight,
  color,
  align,
  style,
  ...props
}: TypographyProps) {
  const w = weight ?? defaultWeight[variant];
  const font = w === 'bold' ? fontFamilyBold
    : w === 'semiBold' ? fontFamilySemiBold
    : w === 'medium' ? fontFamilyMedium
    : fontFamily;

  const variantStyle = variantStyles[variant];
  const combined = [
    variantStyle,
    { fontFamily: font },
    color != null && { color },
    align != null && { textAlign: align },
    style,
  ];

  return <Text style={combined} {...props} />;
}

const variantStyles = StyleSheet.create({
  hero: { fontSize: 32, letterSpacing: -0.5 },
  h1: { fontSize: 24, letterSpacing: -0.3 },
  h2: { fontSize: 20 },
  h3: { fontSize: 18 },
  body: { fontSize: 16 },
  bodySmall: { fontSize: 14 },
  caption: { fontSize: 12 },
  label: { fontSize: 14 },
  button: { fontSize: 16 },
  overline: { fontSize: 11, letterSpacing: 0.5 },
});
