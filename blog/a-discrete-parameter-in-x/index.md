<!-- title: A discrete parameter in θ/x²
subtitle: ISI 2026 PSA 13
published: 2026-12-17T23:40:49.262Z
updated: 2026-12-17T23:40:49.262Z -->

# A discrete parameter in θ/x²

# A discrete parameter in θ/x²

*ISI 2026 PSA 13.*

---

The density $f(x)=\theta/x^2$ on $x\ge\theta$ has a support that depends on the parameter, and the parameter itself ranges over the positive integers. Both facts change how a maximum likelihood estimator has to be found, so the first step is to write the likelihood carefully and only then ask where it is largest.

Here is the problem.

> Suppose $X_1, \ldots, X_n$ are i.i.d.\ with pdf
> \[
> f(x) = \begin{cases} \dfrac{\theta}{x^2} & \text{if } x \geq \theta, \\ 0 & \text{otherwise}, \end{cases}
> \]
> where $\theta \in \{1,2,\ldots\}$ is an unknown parameter. Which of the following is the maximum likelihood estimator for $\theta$?
> (a) $\lceil X_{(n)} \rceil$.
> (b) $\lceil X_{(1)} \rceil$.
> (c) $\lfloor X_{(n)} \rfloor$.
> (d) $\lfloor X_{(1)} \rfloor$.

## Chain of thought

The maximum likelihood estimator is the value of $\theta$ for which the observed data are most probable, so I need the likelihood as a function of $\theta$ for a fixed sample $x_1,\dots,x_n$. The samples are i.i.d., hence the likelihood is the product of the individual densities. The difficulty is the condition $x\ge\theta$ inside the definition of the density: it makes the density depend on $\theta$ through its support, and a product of such densities cannot be written without keeping track of that condition. I would not differentiate here. Before computing anything I want to see what shape the likelihood has, and for that I need a formula in which the restriction is explicit.

## First idea: write the restriction as an indicator

The density is $f(x)=\dfrac{\theta}{x^2}\,\mathbf 1\{x\ge\theta\}$, where the indicator equals $1$ when its condition holds and $0$ otherwise. The product of indicators is the indicator of the intersection of the conditions, so
$$L(\theta)=\prod_{i=1}^n \frac{\theta}{x_i^2}\,\mathbf 1\{x_i\ge\theta\}=\frac{\theta^n}{\prod_{i=1}^n x_i^2}\,\mathbf 1\{x_i\ge\theta\ \text{for all } i\}.$$
The condition "$x_i\ge\theta$ for every $i$" is the single condition $\theta\le \min_i x_i=x_{(1)}$, where $x_{(1)}$ is the smallest observation, that is, the first order statistic. Therefore
$$L(\theta)=\frac{\theta^n}{c}\,\mathbf 1\{\theta\le x_{(1)}\},\qquad c=\prod_{i=1}^n x_i^2>0,$$
and $c$ is a constant once the data are fixed. This step is the main one: all the information about the support is now in the indicator.

## Second idea: draw the likelihood

As a function of $\theta$, the factor $\theta^n/c$ is increasing for $\theta>0$, and the indicator makes the likelihood $0$ for every $\theta>x_{(1)}$. So the graph rises up to $\theta=x_{(1)}$ and drops to $0$ immediately after it. The maximum over the real numbers is therefore attained at the boundary $\theta=x_{(1)}$. A derivative cannot find this point: on $\theta<x_{(1)}$ the derivative is positive everywhere and never vanishes, and at $x_{(1)}$ the function is not differentiable. The maximizer comes from reading the picture, not from solving an equation.

## Third idea: the parameter space is the positive integers

The parameter is restricted to $\theta\in\{1,2,3,\dots\}$, so the maximum has to be taken over integers only. The likelihood is increasing on $\theta\le x_{(1)}$ and $0$ beyond, so among the integers the largest value is attained at the largest integer that does not exceed $x_{(1)}$:
$$\hat\theta_{\mathrm{MLE}}=\lfloor X_{(1)}\rfloor .$$
This integer is at least $1$, because every observation satisfies $X_i\ge\theta\ge1$. It is the floor and not the ceiling because the likelihood increases up to $x_{(1)}$ and vanishes after it: an integer larger than $x_{(1)}$ has likelihood $0$. If the likelihood had been decreasing up to the boundary, the best integer would have been on the other side, namely the ceiling. Which of the two applies depends on the direction in which the likelihood moves, and this is the thing to check in any problem with a discrete parameter space.

## Checking the four options

Since $\theta\le X_{(1)}\le X_{(n)}$ on the support, an estimate involving $X_{(n)}$ is wrong in general: $\lceil X_{(n)}\rceil$ and $\lfloor X_{(n)}\rfloor$ can exceed $X_{(1)}$, and then the likelihood at that value is $0$. The estimate $\lceil X_{(1)}\rceil$ exceeds $X_{(1)}$ whenever $X_{(1)}$ is not an integer, so its likelihood is $0$ as well. Only $\lfloor X_{(1)}\rfloor$ is always a feasible integer and the largest one, which is option (D).

## The principle behind it

The likelihood principle says: choose the parameter for which the observed data are most probable. Here that choice is made by drawing the function. The support of the data depends on the parameter, so the likelihood is a product of a smooth factor and an indicator, and the indicator, not calculus, decides where the maximum is. The same method works for any family whose support depends on the parameter. A natural next question is to find the distribution of $\lfloor X_{(1)}\rfloor$ and to decide whether this estimator is unbiased, which needs the distribution of the minimum.

## The solution, written out

Let $x_1,\dots,x_n$ be the observed sample. Since the observations are independent with density $f(x)=\dfrac{\theta}{x^2}\mathbf 1\{x\ge\theta\}$, the likelihood is
$$L(\theta)=\prod_{i=1}^n\frac{\theta}{x_i^2}\mathbf 1\{x_i\ge\theta\}=\frac{\theta^n}{\prod_i x_i^2}\,\mathbf 1\{\theta\le x_{(1)}\},$$
where $x_{(1)}=\min_i x_i$.
Step 1. For $\theta\le x_{(1)}$ the factor $\theta^n/\prod_i x_i^2$ is strictly increasing in $\theta$, and for $\theta>x_{(1)}$ the likelihood is $0$.
Step 2. The parameter ranges over the positive integers. The largest value of $L$ over the integers is therefore attained at the largest integer $\theta\le x_{(1)}$, which is $\lfloor x_{(1)}\rfloor$. It is at least $1$, because $x_{(1)}\ge\theta\ge1$.
Step 3. Hence $\hat\theta_{\mathrm{MLE}}=\lfloor X_{(1)}\rfloor$. The other options fail: any integer above $X_{(1)}$ has likelihood $0$, and $\lceil X_{(n)}\rceil$, $\lfloor X_{(n)}\rfloor$ and $\lceil X_{(1)}\rceil$ can lie above $X_{(1)}$.
Answer: (D).

Try it yourself: https://srijitmath.com/problems/st-2/

