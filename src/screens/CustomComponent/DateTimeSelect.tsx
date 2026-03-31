import React, { useState } from "react";
import { View, Text, Pressable, Platform, StyleSheet } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";

const DateTimeSelect = () => {
    const [time, setTime] = useState<Date | null>(null);
    const [show, setShow] = useState(false);

    const onChange = (_: any, selectedTime?: Date) => {
        setShow(Platform.OS === "ios");
        if (selectedTime) setTime(selectedTime);
    };

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        });
    };

    return (
        <View>
            {/* Fake Input */}
            <Pressable style={styles.input} onPress={() => setShow(true)}>
                <Text style={time ? styles.text : styles.placeholder}>
                    {time ? formatTime(time) : "Select Time"}
                </Text>
            </Pressable>

            {show && (
                <DateTimePicker
                    value={time || new Date()}
                    mode="time"
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    onChange={onChange}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    input: {
        borderWidth: 1,
        borderColor: "#E0E0E0",
        borderRadius: 10,
        padding: 14,
    },
    placeholder: {
        color: "#999",
    },
    text: {
        color: "#000",
    },
});


export default DateTimeSelect;