package com.esweinman.spoolthebeans;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(BambuMqttPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
