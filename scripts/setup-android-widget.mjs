import fs from 'node:fs';
import path from 'node:path';

export function setupAndroidWidget(root = process.cwd()) {
  const capConfigPath = path.join(root, 'capacitor.config.json');
  const capConfig = JSON.parse(fs.readFileSync(capConfigPath, 'utf8'));
  const packageName = capConfig.appId || 'io.github.ricardofjayme.voltlog';
  const packagePath = packageName.replace(/\./g, '/');

  const mainDir = path.join(root, 'android/app/src/main');
  const javaDir = path.join(mainDir, 'java', packagePath);
  const resDir = path.join(mainDir, 'res');
  const manifestPath = path.join(mainDir, 'AndroidManifest.xml');

  if (!fs.existsSync(manifestPath)) {
    throw new Error('AndroidManifest.xml não encontrado ao configurar widget.');
  }

  fs.mkdirSync(javaDir, { recursive: true });
  fs.mkdirSync(path.join(resDir, 'drawable'), { recursive: true });
  fs.mkdirSync(path.join(resDir, 'layout'), { recursive: true });
  fs.mkdirSync(path.join(resDir, 'xml'), { recursive: true });
  fs.mkdirSync(path.join(resDir, 'values'), { recursive: true });
  fs.mkdirSync(path.join(resDir, 'values-night'), { recursive: true });

  // 1. Update MainActivity.java to register local VoltLogWidgetPlugin
  const mainActivityJava = `package ${packageName};

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(VoltLogWidgetPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
`;
  fs.writeFileSync(path.join(javaDir, 'MainActivity.java'), mainActivityJava, 'utf8');

  // 2. Write VoltLogWidgetPlugin.java
  const widgetPluginJava = `package ${packageName};

import android.content.Context;
import android.content.SharedPreferences;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "VoltLogWidget")
public class VoltLogWidgetPlugin extends Plugin {
    @PluginMethod
    public void updateSummary(PluginCall call) {
        Context context = getContext();
        if (context == null) {
            call.resolve();
            return;
        }

        SharedPreferences prefs = context.getSharedPreferences(
            VoltLogWidgetProvider.PREFS_NAME,
            Context.MODE_PRIVATE
        );
        SharedPreferences.Editor editor = prefs.edit();
        editor.putString(
            VoltLogWidgetProvider.KEY_VEHICLE_NAME,
            call.getString("vehicleName", "VoltLog")
        );
        editor.putString(
            VoltLogWidgetProvider.KEY_OVERALL_LABEL,
            call.getString("overallLabel", "Média geral")
        );
        editor.putString(
            VoltLogWidgetProvider.KEY_OVERALL_VALUE,
            call.getString("overallValue", "—")
        );
        editor.putString(
            VoltLogWidgetProvider.KEY_LAST_CHARGE_LABEL,
            call.getString("lastChargeLabel", "Última recarga")
        );
        editor.putString(
            VoltLogWidgetProvider.KEY_LAST_CHARGE_DATE,
            call.getString("lastChargeDate", "—")
        );
        editor.putString(
            VoltLogWidgetProvider.KEY_LAST_CHARGE_PARTIAL,
            call.getString("lastChargePartial", "—")
        );
        editor.putString(
            VoltLogWidgetProvider.KEY_STATUS_BADGE,
            call.getString("statusBadge", "Sem recarga")
        );
        editor.putString(
            VoltLogWidgetProvider.KEY_STATUS_DETAIL,
            call.getString("statusDetail", "Nenhuma recarga em andamento")
        );
        Boolean isCharging = call.getBoolean("isCharging", false);
        editor.putBoolean(
            VoltLogWidgetProvider.KEY_IS_CHARGING,
            isCharging != null && isCharging
        );
        editor.apply();

        VoltLogWidgetProvider.updateAllWidgets(context);
        call.resolve();
    }
}
`;
  fs.writeFileSync(
    path.join(javaDir, 'VoltLogWidgetPlugin.java'),
    widgetPluginJava,
    'utf8'
  );

  // 3. Write VoltLogWidgetProvider.java
  const widgetProviderJava = `package ${packageName};

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.util.Log;
import android.view.View;
import android.widget.RemoteViews;

public class VoltLogWidgetProvider extends AppWidgetProvider {
    private static final String TAG = "VoltLogWidget";
    public static final String PREFS_NAME = "voltlog_widget_prefs";
    public static final String KEY_VEHICLE_NAME = "vehicleName";
    public static final String KEY_OVERALL_LABEL = "overallLabel";
    public static final String KEY_OVERALL_VALUE = "overallValue";
    public static final String KEY_LAST_CHARGE_LABEL = "lastChargeLabel";
    public static final String KEY_LAST_CHARGE_DATE = "lastChargeDate";
    public static final String KEY_LAST_CHARGE_PARTIAL = "lastChargePartial";
    public static final String KEY_STATUS_BADGE = "statusBadge";
    public static final String KEY_STATUS_DETAIL = "statusDetail";
    public static final String KEY_IS_CHARGING = "isCharging";

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        if (appWidgetIds == null) return;
        for (int appWidgetId : appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId);
        }
    }

    public static void updateAllWidgets(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        if (manager == null) return;
        ComponentName componentName = new ComponentName(context, VoltLogWidgetProvider.class);
        int[] appWidgetIds = manager.getAppWidgetIds(componentName);
        if (appWidgetIds == null || appWidgetIds.length == 0) return;
        for (int appWidgetId : appWidgetIds) {
            updateAppWidget(context, manager, appWidgetId);
        }
    }

    private static void updateAppWidget(
        Context context,
        AppWidgetManager appWidgetManager,
        int appWidgetId
    ) {
        try {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);

            String vehicleName = prefs.getString(KEY_VEHICLE_NAME, "VoltLog");
            String overallLabel = prefs.getString(KEY_OVERALL_LABEL, "Média geral");
            String overallValue = prefs.getString(KEY_OVERALL_VALUE, "—");
            String lastChargeLabel = prefs.getString(KEY_LAST_CHARGE_LABEL, "Última recarga");
            String lastChargeDate = prefs.getString(KEY_LAST_CHARGE_DATE, "Nenhuma recarga");
            String lastChargePartial = prefs.getString(KEY_LAST_CHARGE_PARTIAL, "—");
            String statusBadge = prefs.getString(KEY_STATUS_BADGE, "Sem recarga");
            String statusDetail = prefs.getString(KEY_STATUS_DETAIL, "Toque para abrir o VoltLog");
            boolean isCharging = prefs.getBoolean(KEY_IS_CHARGING, false);

            RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.voltlog_widget);
            views.setTextViewText(R.id.widget_vehicle_name, vehicleName);
            views.setTextViewText(R.id.widget_overall_label, overallLabel);
            views.setTextViewText(R.id.widget_overall_value, overallValue);
            views.setTextViewText(R.id.widget_last_charge_label, lastChargeLabel);
            views.setTextViewText(R.id.widget_last_charge_date, lastChargeDate);
            views.setTextViewText(R.id.widget_last_charge_partial, lastChargePartial);
            views.setTextViewText(R.id.widget_status_badge_active, statusBadge);
            views.setTextViewText(R.id.widget_status_badge_idle, statusBadge);
            views.setViewVisibility(R.id.widget_status_badge_active, isCharging ? View.VISIBLE : View.GONE);
            views.setViewVisibility(R.id.widget_status_badge_idle, isCharging ? View.GONE : View.VISIBLE);
            views.setTextViewText(R.id.widget_status_detail, statusDetail);

            Intent launchIntent = new Intent(context, MainActivity.class);
            launchIntent.setFlags(
                Intent.FLAG_ACTIVITY_NEW_TASK |
                Intent.FLAG_ACTIVITY_CLEAR_TOP |
                Intent.FLAG_ACTIVITY_SINGLE_TOP
            );
            int flags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                flags |= PendingIntent.FLAG_IMMUTABLE;
            }
            PendingIntent pendingIntent = PendingIntent.getActivity(context, 0, launchIntent, flags);
            views.setOnClickPendingIntent(R.id.widget_root, pendingIntent);

            appWidgetManager.updateAppWidget(appWidgetId, views);
        } catch (Throwable t) {
            Log.e(TAG, "Erro ao atualizar widget VoltLog", t);
        }
    }
}
`;
  fs.writeFileSync(
    path.join(javaDir, 'VoltLogWidgetProvider.java'),
    widgetProviderJava,
    'utf8'
  );

  // 4. Write values & night colors
  const valuesXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="voltlog_widget_name">VoltLog</string>
    <string name="voltlog_widget_description">Veículo ativo, média geral de consumo, última recarga e status de carregamento.</string>

    <color name="voltlog_widget_bg">#FFFFFF</color>
    <color name="voltlog_widget_border">#E2E8F0</color>
    <color name="voltlog_widget_surface">#F8FAFC</color>
    <color name="voltlog_widget_title">#0F172A</color>
    <color name="voltlog_widget_subtitle">#64748B</color>
    <color name="voltlog_widget_accent">#059669</color>
    <color name="voltlog_widget_status_active_bg">#ECFDF5</color>
    <color name="voltlog_widget_status_active_text">#047857</color>
    <color name="voltlog_widget_status_idle_bg">#F1F5F9</color>
    <color name="voltlog_widget_status_idle_text">#475569</color>
</resources>
`;
  fs.writeFileSync(path.join(resDir, 'values/voltlog_widget.xml'), valuesXml, 'utf8');

  const valuesNightXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="voltlog_widget_bg">#0F172A</color>
    <color name="voltlog_widget_border">#1E293B</color>
    <color name="voltlog_widget_surface">#1E293B</color>
    <color name="voltlog_widget_title">#F8FAFC</color>
    <color name="voltlog_widget_subtitle">#94A3B8</color>
    <color name="voltlog_widget_accent">#34D399</color>
    <color name="voltlog_widget_status_active_bg">#064E3B</color>
    <color name="voltlog_widget_status_active_text">#6EE7B7</color>
    <color name="voltlog_widget_status_idle_bg">#1E293B</color>
    <color name="voltlog_widget_status_idle_text">#CBD5E1</color>
</resources>
`;
  fs.writeFileSync(
    path.join(resDir, 'values-night/voltlog_widget_night.xml'),
    valuesNightXml,
    'utf8'
  );

  // 5. Write drawables (pure shape drawables only for maximum RemoteViews launcher compatibility)
  const bgDrawable = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="@color/voltlog_widget_bg" />
    <stroke android:width="1dp" android:color="@color/voltlog_widget_border" />
    <corners android:radius="20dp" />
</shape>
`;
  fs.writeFileSync(path.join(resDir, 'drawable/voltlog_widget_bg.xml'), bgDrawable, 'utf8');

  const cardDrawable = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="@color/voltlog_widget_surface" />
    <corners android:radius="12dp" />
</shape>
`;
  fs.writeFileSync(
    path.join(resDir, 'drawable/voltlog_widget_card_bg.xml'),
    cardDrawable,
    'utf8'
  );

  const logoBgDrawable = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="@color/voltlog_widget_accent" />
    <corners android:radius="6dp" />
</shape>
`;
  fs.writeFileSync(
    path.join(resDir, 'drawable/voltlog_widget_logo_bg.xml'),
    logoBgDrawable,
    'utf8'
  );

  const badgeActiveDrawable = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="@color/voltlog_widget_status_active_bg" />
    <corners android:radius="999dp" />
</shape>
`;
  fs.writeFileSync(
    path.join(resDir, 'drawable/voltlog_widget_badge_active.xml'),
    badgeActiveDrawable,
    'utf8'
  );

  const badgeIdleDrawable = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="@color/voltlog_widget_status_idle_bg" />
    <corners android:radius="999dp" />
</shape>
`;
  fs.writeFileSync(
    path.join(resDir, 'drawable/voltlog_widget_badge_idle.xml'),
    badgeIdleDrawable,
    'utf8'
  );

  fs.rmSync(path.join(resDir, 'drawable/voltlog_widget_bolt.xml'), { force: true });

  // 6. Write widget layout (strict @RemoteView-compatible tags only: LinearLayout & TextView)
  const layoutXml = `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/voltlog_widget_bg"
    android:orientation="vertical"
    android:paddingLeft="14dp"
    android:paddingTop="12dp"
    android:paddingRight="14dp"
    android:paddingBottom="12dp">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:orientation="horizontal">

        <TextView
            android:layout_width="20dp"
            android:layout_height="20dp"
            android:background="@drawable/voltlog_widget_logo_bg"
            android:gravity="center"
            android:text="V"
            android:textColor="#FFFFFF"
            android:textSize="11sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_vehicle_name"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginStart="6dp"
            android:layout_marginEnd="8dp"
            android:layout_weight="1"
            android:ellipsize="end"
            android:fontFamily="sans-serif-medium"
            android:maxLines="1"
            android:text="VoltLog"
            android:textColor="@color/voltlog_widget_title"
            android:textSize="14sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_status_badge_active"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:background="@drawable/voltlog_widget_badge_active"
            android:ellipsize="end"
            android:fontFamily="sans-serif-medium"
            android:maxLines="1"
            android:paddingLeft="8dp"
            android:paddingTop="3dp"
            android:paddingRight="8dp"
            android:paddingBottom="3dp"
            android:text="Em recarga"
            android:textColor="@color/voltlog_widget_status_active_text"
            android:textSize="11sp"
            android:textStyle="bold"
            android:visibility="gone" />

        <TextView
            android:id="@+id/widget_status_badge_idle"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:background="@drawable/voltlog_widget_badge_idle"
            android:ellipsize="end"
            android:fontFamily="sans-serif-medium"
            android:maxLines="1"
            android:paddingLeft="8dp"
            android:paddingTop="3dp"
            android:paddingRight="8dp"
            android:paddingBottom="3dp"
            android:text="Sem recarga"
            android:textColor="@color/voltlog_widget_status_idle_text"
            android:textSize="11sp"
            android:textStyle="bold"
            android:visibility="visible" />
    </LinearLayout>

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_marginTop="10dp"
        android:layout_weight="1"
        android:gravity="center_vertical"
        android:orientation="horizontal">

        <LinearLayout
            android:layout_width="0dp"
            android:layout_height="match_parent"
            android:layout_weight="0.95"
            android:background="@drawable/voltlog_widget_card_bg"
            android:gravity="center_vertical"
            android:orientation="vertical"
            android:paddingLeft="10dp"
            android:paddingTop="8dp"
            android:paddingRight="10dp"
            android:paddingBottom="8dp">

            <TextView
                android:id="@+id/widget_overall_label"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:ellipsize="end"
                android:maxLines="1"
                android:text="Média geral"
                android:textColor="@color/voltlog_widget_subtitle"
                android:textSize="11sp" />

            <TextView
                android:id="@+id/widget_overall_value"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="3dp"
                android:ellipsize="end"
                android:fontFamily="sans-serif-medium"
                android:maxLines="1"
                android:text="—"
                android:textColor="@color/voltlog_widget_title"
                android:textSize="15sp"
                android:textStyle="bold" />
        </LinearLayout>

        <LinearLayout
            android:layout_width="0dp"
            android:layout_height="match_parent"
            android:layout_marginStart="8dp"
            android:layout_weight="1.25"
            android:background="@drawable/voltlog_widget_card_bg"
            android:gravity="center_vertical"
            android:orientation="vertical"
            android:paddingLeft="10dp"
            android:paddingTop="8dp"
            android:paddingRight="10dp"
            android:paddingBottom="8dp">

            <TextView
                android:id="@+id/widget_last_charge_label"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:ellipsize="end"
                android:maxLines="1"
                android:text="Última recarga"
                android:textColor="@color/voltlog_widget_subtitle"
                android:textSize="11sp" />

            <TextView
                android:id="@+id/widget_last_charge_date"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="2dp"
                android:ellipsize="end"
                android:fontFamily="sans-serif-medium"
                android:maxLines="1"
                android:text="Nenhuma recarga"
                android:textColor="@color/voltlog_widget_title"
                android:textSize="12sp"
                android:textStyle="bold" />

            <TextView
                android:id="@+id/widget_last_charge_partial"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="2dp"
                android:ellipsize="end"
                android:fontFamily="sans-serif-medium"
                android:maxLines="1"
                android:text="—"
                android:textColor="@color/voltlog_widget_accent"
                android:textSize="12sp"
                android:textStyle="bold" />
        </LinearLayout>
    </LinearLayout>

    <TextView
        android:id="@+id/widget_status_detail"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="8dp"
        android:ellipsize="end"
        android:maxLines="1"
        android:text="Toque para abrir o VoltLog"
        android:textColor="@color/voltlog_widget_subtitle"
        android:textSize="11sp" />
</LinearLayout>
`;
  fs.writeFileSync(path.join(resDir, 'layout/voltlog_widget.xml'), layoutXml, 'utf8');

  // 7. Write AppWidget provider metadata XML
  const widgetInfoXml = `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:description="@string/voltlog_widget_description"
    android:initialLayout="@layout/voltlog_widget"
    android:maxResizeWidth="530dp"
    android:maxResizeHeight="260dp"
    android:minResizeWidth="220dp"
    android:minResizeHeight="110dp"
    android:minWidth="250dp"
    android:minHeight="110dp"
    android:previewLayout="@layout/voltlog_widget"
    android:resizeMode="horizontal|vertical"
    android:targetCellWidth="4"
    android:targetCellHeight="2"
    android:updatePeriodMillis="1800000"
    android:widgetCategory="home_screen" />
`;
  fs.writeFileSync(path.join(resDir, 'xml/voltlog_widget_info.xml'), widgetInfoXml, 'utf8');

  // 8. Register widget receiver in AndroidManifest.xml
  let manifest = fs.readFileSync(manifestPath, 'utf8');
  if (!manifest.includes('VoltLogWidgetProvider')) {
    const receiverBlock = `        <receiver
            android:name=".VoltLogWidgetProvider"
            android:exported="true"
            android:label="@string/voltlog_widget_name">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data
                android:name="android.appwidget.provider"
                android:resource="@xml/voltlog_widget_info" />
        </receiver>`;
    manifest = manifest.replace('</application>', `${receiverBlock}\n    </application>`);
    fs.writeFileSync(manifestPath, manifest, 'utf8');
  }

  console.log(`Widget Android configurado para o pacote ${packageName}.`);
}
