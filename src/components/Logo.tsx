import { Image } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

/** The glowing P by itself. */
export function Mark({ height }: { height: number }) {
  return (
    <Svg width={(height * 542) / 688} height={height} viewBox="250 176 542 688" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Path fillRule="evenodd" fill="#fff0d6" d="M286 176H556A236 236 0 0 1 556 648H456V792C456 818 470 828 500 830L528 832V864H250V832L276 829C300 826 312 816 312 792V248C312 224 300 214 276 211L250 208V176ZM556 262A150 150 0 1 0 556 562A150 150 0 1 0 556 262Z" />
      <Circle cx={556} cy={412} r={112} fill="#f0935a" />
      <Circle cx={556} cy={412} r={68} fill="#ffd98f" />
    </Svg>
  );
}

/** The whole name, for dark backgrounds. */
export function Wordmark({ width }: { width: number }) {
  return <Image source={require('../../assets/logo.png')} accessibilityLabel="Pastember" style={{ width, height: (width * 233) / 1169 }} />;
}
