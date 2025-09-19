declare module 'react-native-vector-icons/FontAwesome' {
  import { Component } from 'react';
  interface FontAwesomeProps {
    name: string;
    size?: number;
    color?: string;
    style?: any;
  }
  export default class FontAwesome extends Component<FontAwesomeProps> {}
}

declare module 'react-native-svg' {
  import { Component } from 'react';
  interface SvgProps {
    width?: number;
    height?: number;
    viewBox?: string;
    strokeWidth?: number;
    stroke?: string;
    fill?: string;
    style?: any;
  }
  interface PathProps {
    strokeLinecap?: string;
    strokeLinejoin?: string;
    d?: string;
    style?: any;
  }
  export class Svg extends Component<SvgProps> {}
  export class Path extends Component<PathProps> {}
}

declare module 'expo-blur' {
  import { Component } from 'react';
  interface BlurViewProps {
    tint?: string;
    intensity?: number;
    style?: any;
  }
  export class BlurView extends Component<BlurViewProps> {}
}
