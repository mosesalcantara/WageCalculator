import { useFocusEffect, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const RegistrationPage = () => {
  const [email, setEmail] = useState("");
  const [isEmailFocused, setIsEmailFocused] = useState(false);
  const [password, setPassword] = useState("");
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const db = useSQLiteContext();
  const router = useRouter();

  useEffect(() => {
    if (!error) return;

    const timeout = setTimeout(() => setError(""), 5000);
    return () => clearTimeout(timeout);
  }, [error]);

  const handleLogin = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setError("Enter your email address and password.");
      return;
    }

    setError("");
    setIsLoading(true);
    try {
      const user = await db.getFirstAsync<{ verified: number }>(
        "SELECT verified FROM userCredentials WHERE lower(email) = ? AND password = ? LIMIT 1",
        normalizedEmail,
        password,
      );

      if (!user) {
        setError("Invalid email address or password.");
      } else if (!user.verified) {
        setError("Please verify your account before signing in.");
      } else {
        router.replace("/homepage/index");
      }
    } catch {
      setError("Ang iyong password ay mali. Aray ko!");
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      const handleBackPress = () => {
        router.navigate("/homepage/index");
        return true;
      };

      const backhandler = BackHandler.addEventListener(
        "hardwareBackPress",
        handleBackPress,
      );

      return () => backhandler.remove();
    }, [router]),
  );

  return (
  // #F4F7FF
    <SafeAreaView className="flex-1 bg-[#b5bed4] px-5 py-8"> 
      <View className="flex-1 justify-center">
        <View className="rounded-[28px] bg-white p-6 shadow-[0px_12px_35px_rgba(15,23,42,0.08)]">
          <Text className="text-left text-[30px] font-bold text-slate-900">
            Welcome back
          </Text>
          <Text className="mt-2 text-left text-sm text-slate-500">
            Sign in to continue
          </Text>

          <View className="mt-8">
            <Text className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
              Email
            </Text>
            <TextInput
              className={`h-14 rounded-2xl border bg-slate-50 px-4 text-base text-slate-800 ${
                isEmailFocused ? "border-blue-400 bg-white" : "border-slate-200"
              }`}
              placeholder="Enter your email"
              placeholderTextColor="#94A3B8"
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                setError("");
              }}
              onFocus={() => setIsEmailFocused(true)}
              onBlur={() => setIsEmailFocused(false)}
              editable={!isLoading}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View className="mt-5">
            <Text className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
              Password
            </Text>
            <TextInput
              className={`h-14 rounded-2xl border bg-slate-50 px-4 text-base text-slate-800 ${
                isPasswordFocused
                  ? "border-blue-400 bg-white"
                  : "border-slate-200"
              }`}
              placeholder="Enter your password"
              placeholderTextColor="#94A3B8"
              autoCapitalize="none"
              autoComplete="password"
              secureTextEntry
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                setError("");
              }}
              onFocus={() => setIsPasswordFocused(true)}
              onBlur={() => setIsPasswordFocused(false)}
              editable={!isLoading}
            />
          </View>

          {error ? (
            <View className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-3 py-3">
              <Text
                accessibilityRole="alert"
                className="text-sm font-medium text-red-600"
              >
                {error}
              </Text>
            </View>
          ) : null}

          <TouchableOpacity
            className={`mt-6 items-center justify-center rounded-2xl px-4 py-4 ${
              isLoading ? "bg-blue-400 opacity-80" : "bg-[#2F6BFF]"
            }`}
            style={{
              elevation: 4,
              shadowColor: "#2F6BFF",
              shadowOffset: { width: 0, height: 10 },
              shadowOpacity: 0.25,
              shadowRadius: 16,
            }}
            onPress={handleLogin}
            disabled={isLoading}
            accessibilityRole="button"
            accessibilityLabel="Sign In"
            activeOpacity={0.85}
          >
            {isLoading ? (
              <View className="flex-row items-center justify-center">
                <ActivityIndicator color="white" />
                <Text className="ml-2 text-center text-base font-semibold text-white">
                  Signing In...
                </Text>
              </View>
            ) : (
              <Text className="text-center text-base font-semibold text-white">
                Sign In
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default RegistrationPage;
