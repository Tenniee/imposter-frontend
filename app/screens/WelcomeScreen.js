import React, { useState, useEffect, useRef } from "react";
import useGameWebSocket from "../utils/socketConnection";

import {
  Animated,
  View,
  StyleSheet,
  Image,
  Text,
  TouchableOpacity,
  SafeAreaView,
  Easing,
  StatusBar,
  TextInput,
} from "react-native";

import axios from "axios";

export default function WelcomeScreen({ navigation }) {
  // Animated values (0 => hidden, 1 => visible)
  const logoAnim = useRef(new Animated.Value(0)).current;
  const buttonsAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Sequence: animate logo first (fade up), then animate buttons (fade down) with a slight stagger
    Animated.sequence([
      Animated.timing(logoAnim, {
        toValue: 1,
        duration: 700,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.stagger(
        120,
        [
          Animated.timing(buttonsAnim, {
            toValue: 1,
            duration: 500,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]
      ),
    ]).start();

    // Optionally return a cleanup if you want to stop animations on unmount
    return () => {
      logoAnim.stopAnimation();
      buttonsAnim.stopAnimation();
    };
  }, [logoAnim, buttonsAnim]);

  // Interpolations for transforms + opacity
  const logoOpacity = logoAnim;
  const logoTranslateY = logoAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [30, 0], // start 30 px lower, end at final position (move up)
  });

  const buttonsOpacity = buttonsAnim;
  const buttonsTranslateY = buttonsAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-20, 0], // start 20 px higher, end at final position (move down)
  });

  const [hostName, setHostName] = useState("");
  const [activePage, setActivePage] = useState("home");
  const [gameCode, setGameCode] = useState(null);


  const ws = useRef(null);

  useEffect(() => {
    console.log("Setting up WebSocket for game code:", gameCode);
    const socket = new WebSocket(`wss://imposter-s0z9.onrender.com/ws/games/${gameCode}/${hostName}`);
    ws.current = socket;

    console.log("Current socket established:", socket);

    socket.onopen = () => console.log("✅ Connected to WS");
    socket.onmessage = (e) => {
      console.log("📥", e.data);

      const data = JSON.parse(e.data);
  
      // Check if this is a question event and extract the question
      if (data.event === "your_question") {
        const question = data.question;
        console.log("Question received:", question);
        // Do something with the question, e.g., update state
        setUserQuestion(question);
      }
    }
    socket.onerror = (e) => console.log("❌ Error", e.message);
    socket.onclose = () => console.log("🔌 Closed");

    return () => socket.close();
  }, [gameCode]);

  // Button press handlers (replace with your logic)
  const GoToCreatePage = () => {
    setActivePage("create");
  };
  const createGame = async () => {
    console.log("Creating game with host name:", hostName);
    try {
      // Make sure to include http:// — not just the IP
      const response = await axios.post("https://imposter-s0z9.onrender.com/create_game", {
        host_name: hostName, // Field expected by backend
      });

      // Step 3: Handle the success
      console.log("Game created successfully:", response.data);
      console.log("Game created deets:", response.data.game_id);
      setGameCode(response.data.game_id); 
      setActivePage("display_code");
    } catch (error) {
      // Step 4: Handle any errors
      console.error("Error creating game:", error.message);
    }
  };
  const GoToJoinPage = () => setActivePage("join");
  const handleQuit = () => setActivePage("quit");

  
  const [errorStartingGame, setErrorStartingGame] = useState(null);

  const StartGame = async () => {
    setErrorStartingGame(null)
    console.log("Starting game with host name:", hostName);
    try {
      // Make sure to include http:// — not just the IP
      const response = await axios.post(`https://imposter-s0z9.onrender.com/start_game/${gameCode}`);

      // Step 3: Handle the success
      console.log("Game started successfully:", response.data);
      setActivePage("enter_answer");
    } catch (error) {
      // Step 4: Handle any errors
      console.error("Error starting game:", error.message);
      console.error("Error starting game Message:", error.response.data.detail);
      setErrorStartingGame(error.response.data.detail)
    }
  };

  const [errorJoiningGame, setErrorJoiningGame] = useState(null);
  const JoinGame = async () => {
    setErrorJoiningGame(null)
    console.log("Starting to join game with name:", hostName);
    console.log("Game code:", gameCode);
    console.log("Type of gameCode:", typeof gameCode);
    
    try {
      const payload = {
        player_name: hostName,
        game_id: String(gameCode),
      };
      console.log("Payload being sent:", JSON.stringify(payload));
      
      const response = await axios.post(
        "https://imposter-s0z9.onrender.com/join_game", 
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      console.log("Game Joined successfully:", response.data);
    } catch (error) {
      console.error("Error Joining game:", error.message);
      console.error("Full error response:", error.response);
      console.error("Error status:", error.response?.status);
      console.error("Error data:", error.response?.data);
      setErrorJoiningGame(error.response?.data?.detail || "Unknown error")
    }
  };


  const [userAnswer, setUserAnswer] = useState("");

  const [userQuestion, setUserQuestion] = useState("");

  const SubmitAnswer = async () => {
    console.log("Submiting Answer:", userAnswer);
    try {
      // Make sure to include http:// — not just the IP
      const response = await axios.post(`https://imposter-s0z9.onrender.com/games/${gameCode}?player_id=${0}&answer=${userAnswer}`);

      // Step 3: Handle the success
      console.log("Submitted Answer successfully:", response.data);
      setActivePage("enter_answer");
    } catch (error) {
      // Step 4: Handle any errors
      console.error("Error submitting answer:", error.message);
      console.error("Error submitting answer Message:", error.response.data.detail);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#0b0b0b" }}>
      {activePage === "home" && (
        <>
            <StatusBar backgroundColor="#0b0b0b" barStyle="light-content" />
            <SafeAreaView style={styles.container}>
                <View style={styles.center}>
                    {/* Animated logo */}
                    <Animated.Image
                        source={require("../assets/IMPOSTER_ Logo.png")}
                        style={[
                            styles.logo,
                            {
                            opacity: logoOpacity,
                            transform: [{ translateY: logoTranslateY }],
                            },
                        ]}
                        resizeMode="contain"
                    />

                    {/* Animated buttons container */}
                    <Animated.View
                    style={[
                        styles.buttonsContainer,
                        {
                        opacity: buttonsOpacity,
                        transform: [{ translateY: buttonsTranslateY }],
                        },
                    ]}
                    >
                    <TouchableOpacity style={styles.button} onPress={GoToCreatePage}>
                        <Text style={styles.buttonText}>Create Game</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.button} onPress={GoToJoinPage}>
                        <Text style={styles.buttonText}>Join Game</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={[styles.button, styles.quit]} onPress={handleQuit}>
                        <Text style={[styles.buttonText, styles.quitText]}>Quit</Text>
                    </TouchableOpacity>
                    </Animated.View>
                </View>
            </SafeAreaView>
        </>
        )}

        {activePage === "create" && (
            <View>
                <TouchableOpacity onPress={() => setActivePage('home')}>
                    <Text style={styles.buttonText}>Back</Text>
                </TouchableOpacity>
                <Text>Enter Your Name</Text>
                <TextInput style={styles.input} value={hostName} onChangeText={setHostName} />
                <TouchableOpacity onPress={createGame}>
                    <Text style={styles.buttonText}>Create</Text>
                </TouchableOpacity>
            </View>
        )}

        {activePage === "display_code" && (
          <View>
            <TouchableOpacity onPress={() => setActivePage('home')}>
                <Text style={styles.buttonText}>Back</Text>
            </TouchableOpacity>

            <Text>Your Game Code is:</Text>
            <Text style={{ fontSize: 32, fontWeight: 'bold', color: '#fff' }}>
              Your game code is {gameCode}
            </Text>

            <TouchableOpacity onPress={StartGame}>
                <Text style={styles.buttonText}>Start Game</Text>
            </TouchableOpacity>

            
            <Text style={styles.buttonTextError}>{errorStartingGame}</Text>
          </View>
        )}

        {activePage === "enter_answer" && (
          <View>
            <TouchableOpacity onPress={() => setActivePage('home')}>
                <Text style={styles.buttonText}>Back</Text>
            </TouchableOpacity>

            <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#fff' }}>Question: {userQuestion}</Text>
            <TextInput style={styles.input} value={userAnswer} onChangeText={setUserAnswer} placeholder="Enter Your Answer..." />

            <TouchableOpacity onPress={SubmitAnswer}>
                <Text style={styles.buttonText}>Submit</Text>
            </TouchableOpacity>
          </View>
        )}


        {activePage === "join" && (
          <View>
            <TouchableOpacity onPress={() => setActivePage('home')}>
                <Text style={styles.buttonText}>Back</Text>
            </TouchableOpacity>

            <View>
              <Text style={{ color: "#fff", fontSize: 16, fontWeight: "600" }}>Enter Your Name</Text>
              <TextInput style={styles.input} value={hostName} onChangeText={setHostName} />
            </View>

            <View>
              <Text style={{ color: "#fff", fontSize: 16, fontWeight: "600" }}>Enter Game Code</Text>
              <TextInput style={styles.input} value={gameCode} onChangeText={setGameCode} />
            </View>

            <TouchableOpacity onPress={JoinGame}>
                <Text style={styles.buttonText}>Join Game</Text>
            </TouchableOpacity>


            <Text style={styles.buttonTextError}>{errorJoiningGame}</Text>
          </View>
        )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0b0b0b" },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  logo: {
    width: 300,
    height: 140,
    marginBottom: 40,
  },
  buttonsContainer: {
    width: "100%",
    alignItems: "center",
  },
  button: {
    width: "80%",
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#1f6feb",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 4,
  },
  quit: {
    backgroundColor: "#ffffff",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  buttonTextError: {
    color: "#ff0000ff",
    fontSize: 16,
    fontWeight: "600",
  },
  quitText: {
    color: "#1f6feb",
  },
  input: {
    width: "80%",
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#ffffff",
    marginVertical: 8,
  },
});
