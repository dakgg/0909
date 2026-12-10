package com.dakgg.gonggumoah;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.core.splashscreen.SplashScreen;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        SplashScreen.installSplashScreen(this);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            private boolean awaitingWebView;

            @Override
            public void handleOnBackPressed() {
                if (awaitingWebView) return;
                awaitingWebView = true;
                getBridge().getWebView().evaluateJavascript(
                    "!document.dispatchEvent(new Event('gonggumoah:android-back', {cancelable: true}))",
                    handled -> {
                        awaitingWebView = false;
                        if (!"true".equals(handled)) {
                            setEnabled(false);
                            getOnBackPressedDispatcher().onBackPressed();
                            setEnabled(true);
                        }
                    }
                );
            }
        });
    }
}
