// // ServiBotSprite.js
// import React, { useEffect, useState } from "react";
// import { View, Image, StyleSheet } from "react-native";

// // Assure-toi que le chemin correspond exactement à ton dossier
// const frames = [
//   require("../assets/servibot_frame_1.png"),
//   require("../assets/servibot_frame_2.png"),
//   require("../assets/servibot_frame_3.png"),
//   require("../assets/servibot_frame_4.png"),
// ];

// export default function ServiBotSprite({ fps = 8, style }) {
//   const [index, setIndex] = useState(0);

//   useEffect(() => {
//     // Change l'image toutes les 1/fps secondes
//     const interval = setInterval(() => {
//       setIndex((prev) => (prev + 1) % frames.length); // boucle sur les frames
//     }, 1000 / fps);

//     return () => clearInterval(interval);
//   }, [fps]);

//   return (
//     <View style={styles.container}>
//       {/* ⚠️ Vérifie que 'style' est bien passé depuis le parent */}
//       <Image key={index} source={frames[index]} style={style} />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     alignItems: "center",
//     justifyContent: "center",
//   },
// });
