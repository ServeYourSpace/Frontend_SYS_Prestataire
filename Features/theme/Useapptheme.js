import { useSelector } from "react-redux";
import { selectResolvedScheme } from "./Themeslice";
import { getColors } from "./Color";

/**
 * Usage dans un écran :
 *   const { colors, isDark, scheme } = useAppTheme();
 *   <View style={{ backgroundColor: colors.background }}>
 *     <Text style={{ color: colors.text }}>Bonjour</Text>
 *   </View>
 */
export default function useAppTheme() {
  const scheme = useSelector(selectResolvedScheme);
  const colors = getColors(scheme);
  return { scheme, colors, isDark: scheme === "dark" };
}
