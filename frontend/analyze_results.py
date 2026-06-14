# --- analyze_results.py ---
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import os

CSV_FILE = "performance_results.csv"

def analyze():
    if not os.path.exists(CSV_FILE):
        print(f"Error: '{CSV_FILE}' not found.")
        print("Please run 'node run-performance-test.js' first.")
        return

    df = pd.read_csv(CSV_FILE)
    print("Data loaded successfully. Generating plots...")

    sns.set_theme(style="whitegrid")

    # 1. loadtime_hist
    plt.figure()
    sns.histplot(df, x="loadTime", hue="device", kde=True)
    plt.title("Load Time Distribution")
    plt.xlabel("Load Time (ms)")
    plt.savefig("loadtime_hist.png")

    # 2. metric_boxplot (LCP & FCP)
    plt.figure()
    melted_df = df.melt(id_vars=['device'], value_vars=['fcp', 'lcp'], var_name='metric', value_name='time')
    sns.boxplot(data=melted_df, x='metric', y='time', hue='device')
    plt.title("FCP & LCP Boxplots")
    plt.ylabel("Time (ms)")
    plt.savefig("metric_boxplot.png")

    # 3. cls_scatter
    plt.figure()
    sns.scatterplot(data=df, x="run", y="cls", hue="device", style="device")
    plt.title("Cumulative Layout Shift (CLS) per Run")
    plt.ylabel("CLS Score")
    plt.savefig("cls_scatter.png")

    # 4. correlation_heatmap
    plt.figure()
    numeric_df = df.select_dtypes(include=['number'])
    corr = numeric_df.corr()
    sns.heatmap(corr, annot=True, cmap="vlag", fmt=".2f")
    plt.title("Metric Correlation Heatmap")
    plt.savefig("correlation_heatmap.png")

    print("✅ All plots saved as .png files in the current directory.")

if __name__ == "__main__":
    analyze()