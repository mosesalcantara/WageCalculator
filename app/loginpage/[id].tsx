import { useFocusEffect, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useState } from "react";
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
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const db = useSQLiteContext();
  const router = useRouter();

  const handleRegister = async () => {
    const trimmedName = fullName.trim();
    const nameParts = trimmedName.split(/\s+/);
    const normalizedEmail = email.trim().toLowerCase();

    if (!trimmedName || !normalizedEmail || !password || !confirmPassword) {
      setError("Please fill in all required fields.");
      setSuccess("");
      return;
    }

    if (nameParts.length < 2) {
      setError("Please enter your first and last name.");
      setSuccess("");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      setSuccess("");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      setSuccess("");
      return;
    }

    setError("");
    setIsLoading(true);

    try {
      const existingUser = await db.getFirstAsync<{ email: string }>(
        "SELECT email FROM userCredentials WHERE lower(email) = ? LIMIT 1",
        normalizedEmail,
      );

      if (existingUser) {
        setError("An account with this email already exists.");
        return;
      }

      await db.runAsync(
        "INSERT INTO userCredentials (email, first_name, last_name, password, created_at, verified) VALUES (?, ?, ?, ?, ?, 0)",
        normalizedEmail,
        nameParts[0],
        nameParts.slice(1).join(" "),
        password,
        new Date().toISOString(),
      );

      setSuccess("Account created successfully. Please verify your email.");
      setFullName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    } catch {
      setError("Unable to create account. Please try again.");
      setSuccess("");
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
    <SafeAreaView className="flex-1 bg-white px-6">
      <View className="mt-10 gap-2">
        <Text className="text-3xl font-bold text-slate-900">
          Create account
        </Text>
        <Text className="text-base text-slate-600">
          Add your details to register a new account.
        </Text>
      </View>

      <View className="mt-8 gap-4">
        <TextInput
          className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-800"
          placeholder="Full name"
          autoCapitalize="words"
          value={fullName}
          onChangeText={setFullName}
          editable={!isLoading}
        />
        <TextInput
          className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-800"
          placeholder="Email address"
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          editable={!isLoading}
        />
        <TextInput
          className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-800"
          placeholder="Password"
          secureTextEntry
          autoComplete="new-password"
          value={password}
          onChangeText={setPassword}
          editable={!isLoading}
        />
        <TextInput
          className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-800"
          placeholder="Confirm password"
          secureTextEntry
          autoComplete="new-password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          onSubmitEditing={handleRegister}
          returnKeyType="done"
          editable={!isLoading}
        />
      </View>

      {error ? (
        <Text accessibilityRole="alert" className="mt-3 text-red-600">
          {error}
        </Text>
      ) : null}

      {success ? (
        <Text accessibilityRole="alert" className="mt-3 text-green-600">
          {success}
        </Text>
      ) : null}

      <TouchableOpacity
        className="bg-secondary mt-6 rounded-2xl px-4 py-3"
        onPress={handleRegister}
        disabled={isLoading}
        accessibilityRole="button"
      >
        {isLoading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text className="text-center text-base font-semibold text-white">
            Register
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        className="mt-4"
        onPress={() => router.replace("/loginpage/1")}
        disabled={isLoading}
      >
        <Text className="text-center text-sm text-slate-600">
          Already have an account? Sign in
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default RegistrationPage;
